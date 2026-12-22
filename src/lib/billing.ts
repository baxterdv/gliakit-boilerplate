/**
 * Who is on which plan. Stripe knows who paid; these functions keep a copy in
 * the database (`User` and `Subscription`), so the app can check it. They need
 * the database and Clerk switched on: `features.db` and `features.auth`.
 */
import type { Plan, SubStatus } from "@prisma/client";
import type Stripe from "stripe";

import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";

/** Which plan a Stripe price buys. Add a line for each plan you sell. */
function planForPrice(priceId: string | undefined): Plan {
  if (priceId && priceId === process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO) return "PRO";
  if (priceId && priceId === process.env.NEXT_PUBLIC_STRIPE_PRICE_TEAM) return "TEAM";
  throw new Error(`No plan for the Stripe price ${priceId}. Add it to planForPrice in src/lib/billing.ts.`);
}

/** The plans from smallest to largest. */
const PLANS: Plan[] = ["FREE", "PRO", "TEAM", "SHIP"];

function higherPlan(a: Plan, b: Plan): Plan {
  return PLANS.indexOf(a) >= PLANS.indexOf(b) ? a : b;
}

/** The plan a signed-in user (their Clerk id) is on: FREE until they pay. */
export async function getPlan(clerkId: string): Promise<Plan> {
  const user = await db.user.findUnique({ where: { clerkId }, include: { subscription: true } });
  return higherPlan(user?.subscription?.plan ?? "FREE", user?.subscription?.oneTimePlan ?? "FREE");
}

/**
 * Make sure the person has a `User` row before they pay, so the payment has
 * somewhere to go. An existing row with the same email is only taken over when
 * Clerk has verified that email and the row belongs to nobody else.
 */
export async function ensureUser(person: { clerkId: string; email: string; emailVerified: boolean; name: string | null }) {
  const { clerkId, email, emailVerified, name } = person;
  const known = await db.user.findUnique({ where: { clerkId } });
  if (known) return known;

  const sameEmail = await db.user.findUnique({ where: { email } });
  if (!sameEmail) return db.user.create({ data: { clerkId, email, name } });
  if (sameEmail.clerkId || !emailVerified) throw new Error("Another account already uses this email.");
  return db.user.update({ where: { id: sameEmail.id }, data: { clerkId } });
}

/** How a Stripe status reads in the app. `null`: the first payment hasn't gone through, so nothing changes yet. */
function readStatus(status: Stripe.Subscription.Status): SubStatus | null {
  switch (status) {
    case "active":
    case "trialing":
      return "ACTIVE";
    case "past_due":
      return "PAST_DUE"; // Stripe is still retrying the card, so they keep the plan
    case "incomplete":
      return null;
    default:
      return "CANCELED"; // canceled, unpaid, paused, incomplete_expired
  }
}

/**
 * Save a subscription as it is now. It is read again from Stripe rather than
 * taken from the event, so events that arrive late, twice or out of order
 * all end in the same place.
 */
export async function saveSubscription(subscriptionId: string) {
  const sub = await stripe().subscriptions.retrieve(subscriptionId);
  const clerkId = sub.metadata.userId;
  if (!clerkId) return; // not started by this app's checkout

  const user = await db.user.findUnique({ where: { clerkId }, include: { subscription: true } });
  const status = readStatus(sub.status);
  if (!user || !status) return;

  const ended = status === "CANCELED";
  // An old subscription ending must not take away the plan they have now.
  if (ended && user.subscription?.stripeSubscriptionId !== sub.id) return;

  const item = sub.items.data[0];
  const data = {
    stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    stripeSubscriptionId: sub.id,
    plan: ended ? ("FREE" as const) : planForPrice(item?.price.id),
    status,
    currentPeriodEnd: item ? new Date(item.current_period_end * 1000) : null,
  };
  await db.subscription.upsert({ where: { userId: user.id }, update: data, create: { userId: user.id, ...data } });
}

/** Save a plan bought with a single payment. It is kept apart from any subscription, so neither can undo the other. */
export async function saveOneTimePurchase(session: Stripe.Checkout.Session) {
  const clerkId = session.client_reference_id;
  if (!clerkId || session.mode !== "payment" || session.payment_status === "unpaid") return;

  const user = await db.user.findUnique({ where: { clerkId }, include: { subscription: true } });
  if (!user) return;

  const oneTimePlan = higherPlan(user.subscription?.oneTimePlan ?? "FREE", planForPrice(session.metadata?.priceId));
  await db.subscription.upsert({ where: { userId: user.id }, update: { oneTimePlan }, create: { userId: user.id, oneTimePlan } });
}
