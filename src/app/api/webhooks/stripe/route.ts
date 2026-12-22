import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { saveOneTimePurchase, saveSubscription } from "@/lib/billing";
import { features } from "@/lib/env";
import { stripe } from "@/lib/stripe";

/**
 * POST /api/webhooks/stripe — verify Stripe's events and save who is on
 * which plan (lib/billing.ts). In Stripe, point a webhook at this route with
 * the events in the switch below, and set STRIPE_WEBHOOK_SECRET.
 * If saving fails, the error answers 500 and Stripe sends the event again.
 */
export async function POST(req: Request) {
  if (!features.payments || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Not configured" }, { status: 501 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(
      await req.text(),
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Without a database there is nowhere to save a plan.
  if (!features.db) return NextResponse.json({ received: true });

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await saveSubscription(event.data.object.id);
      break;
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await saveOneTimePurchase(event.data.object);
      break;
  }

  return NextResponse.json({ received: true });
}
