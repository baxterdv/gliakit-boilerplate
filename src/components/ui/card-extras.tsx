"use client";

import * as React from "react";

/**
 * Content added to a section's own card from outside it, above its header and
 * below its body (a status line, an action row, a note). Only the outermost
 * card draws it: the cards inside that one see none. Client-side, so the Card
 * itself stays usable in server components.
 */
const CardExtrasContext = React.createContext<{ above?: React.ReactNode; below?: React.ReactNode } | null>(null);

function CardExtras({ above, below, children }: { above?: React.ReactNode; below?: React.ReactNode; children: React.ReactNode }) {
  return <CardExtrasContext.Provider value={above || below ? { above, below } : null}>{children}</CardExtrasContext.Provider>;
}

/** The extras above or below, inside the card that drew them. */
function CardExtrasSlot({ where }: { where: "above" | "below" }) {
  const extras = React.useContext(CardExtrasContext);
  const content = extras?.[where];
  if (!content) return null;
  return (
    <div data-slot="card-extra" className={where === "above" ? "px-5 pt-4" : "mt-auto px-5 pb-5"}>
      {content}
    </div>
  );
}

/** A card's own content: cards nested in it don't draw the outer card's extras again. */
function CardExtrasScope({ children }: { children?: React.ReactNode }) {
  const extras = React.useContext(CardExtrasContext);
  return extras ? <CardExtrasContext.Provider value={null}>{children}</CardExtrasContext.Provider> : <>{children}</>;
}

export { CardExtras, CardExtrasScope, CardExtrasSlot };
