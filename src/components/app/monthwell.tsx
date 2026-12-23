import { AppFrame, NavAppName, NavItem, NavItemCount, NavItemIcon, NavItemLabel, NavItems, NavLogo, NavPromo } from "@/components/studio/frames";

/**
 * Monthwell's shell, designed in GliaKit Studio: the pages, where they live
 * and the navigation. Every screen wraps itself in it with its own index.
 */
const NAV = ["Home", "Assistant", "Transactions", "Wallet", "Budget", "Goals", "Reports", "Settings"];
/** One route per page in NAV, then the pages reached from another one. */
const LINKS = ["/dashboard", "/assistant", "/transactions", "/wallet", "/budget", "/goals", "/reports", "/settings", "/goals/lisbon-trip"];

/** The hosted demo only: a way back to the kit, at the foot of the menu. */
const IS_GLIAKIT_DEMO = process.env.VERCEL_PROJECT_PRODUCTION_URL === "demo.gliakit.com";
const DEMO_NOTE = {
  type: "note" as const,
  text: "You're exploring the GliaKit demo.",
  links: [
    { label: "Get GliaKit", href: "https://www.gliakit.com/" },
    { label: "Components", href: "https://www.gliakit.com/components" },
  ],
};

const SHELL = {
  role: "maya@monthwell.example",
  search: "Search payments, goals…",
  badges: { Transactions: "2" },
  promo: { title: "Share a budget", text: "Plan the month with someone at home.", action: "Invite" },
  notifications: [
    { title: "Power bill due Tuesday", time: "2h ago", detail: "$86.00 from Everyday", kind: "billing", unread: true },
    { title: "Nilsson Studio paid you", time: "Dec 21", detail: "$650.00", kind: "system" },
  ],
  actions: ["theme"],
  topbar: "plain",
  // The menu on phones; wide screens show MonthwellNav.
  ...(IS_GLIAKIT_DEMO && { sidebar: { parts: [DEMO_NOTE] } }),
} satisfies React.ComponentProps<typeof AppFrame>["shell"];

/**
 * The navigation on wide screens (phones keep the menu and tabs). NavItems
 * draws its one NavItem for every page, with aria-current and data-active on
 * the open one; the Nav* parts fill in the app's name and the invite.
 */
function MonthwellNav() {
  return (
    <div className="flex h-full flex-col gap-6 border-r border-border bg-card px-4 py-5">
      <div className="flex items-center gap-2.5 px-2">
        <NavLogo size="md" />
        <NavAppName className="font-heading text-lg font-semibold tracking-tight text-foreground" />
      </div>
      <NavItems aria-label="Main" className="flex flex-col gap-1">
        <NavItem className="group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-active:bg-muted data-active:font-medium data-active:text-foreground before:absolute before:-left-1 before:inset-y-3 before:w-0.5 before:rounded-full data-active:before:bg-foreground">
          <NavItemIcon className="size-4.5" />
          <NavItemLabel className="flex-1" />
          <NavItemCount className="rounded-full bg-foreground px-1.5 text-xs tabular-nums text-background" />
        </NavItem>
      </NavItems>
      <div className="mt-auto flex flex-col gap-4">
        <NavPromo />
        {IS_GLIAKIT_DEMO && (
          <div className="px-2 text-xs text-muted-foreground">
            <p>{DEMO_NOTE.text}</p>
            <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              {DEMO_NOTE.links.map((link) => (
                <a key={link.href} href={link.href} className="font-medium text-foreground underline-offset-4 hover:underline">
                  {link.label}
                </a>
              ))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** `aside` is the column beside a page's main one; `frame="detail"` lays out a page about one record. */
function MonthwellFrame({ current, frame, aside, children }: { current: number; children: React.ReactNode } & Pick<React.ComponentProps<typeof AppFrame>, "frame" | "aside">) {
  return (
    <AppFrame
      appName="Monthwell"
      nav={NAV}
      links={LINKS}
      current={current}
      user="Maya Lindqvist"
      shell={SHELL}
      customNav={{ placement: "side", bar: true, content: <MonthwellNav /> }}
      frame={frame}
      aside={aside}
    >
      {children}
    </AppFrame>
  );
}

export { MonthwellFrame, NAV as MONTHWELL_NAV, LINKS as MONTHWELL_LINKS };
