import * as React from "react";

import { cn } from "@/lib/utils";

interface StepperProps {
  steps: string[];
  /** Index of the current step (0-based). Earlier steps read as complete. */
  current: number;
  className?: string;
}

/**
 * How wide the stepper needs to be before every step's label sits under its
 * bar: about 6rem a step. Narrower, it keeps the bars and names the current
 * step under them, so a label is never squeezed into broken words.
 */
const ROW_FROM: Record<number, string> = {
  1: "@3xs:flex",
  2: "@3xs:flex",
  3: "@sm:flex",
  4: "@md:flex",
  5: "@xl:flex",
  6: "@2xl:flex",
};
const COMPACT_UNTIL: Record<number, string> = {
  1: "@3xs:hidden",
  2: "@3xs:hidden",
  3: "@sm:hidden",
  4: "@md:hidden",
  5: "@xl:hidden",
  6: "@2xl:hidden",
};

/**
 * Stepper — segmented progress with numbered labels. Complete and current
 * steps get a filled bar; upcoming steps a muted one. Mirrors the Figma
 * Stepper component. In a narrow space the bars stay and only the current
 * step is named ("Step 3 of 5 · Received").
 */
function Stepper({ steps, current, className }: StepperProps) {
  const size = Math.max(steps.length, 1);
  const at = Math.min(Math.max(current, 0), steps.length - 1);
  const bar = (i: number) => cn("h-1.5 w-full rounded-full", i <= current ? "bg-primary" : "bg-muted");
  return (
    <div data-slot="stepper" className={cn("@container w-full", className)}>
      <ol className={cn("hidden w-full gap-6", ROW_FROM[size] ?? "@3xl:flex")}>
        {steps.map((label, i) => {
          const reached = i <= current;
          return (
            <li key={label} aria-current={i === current ? "step" : undefined} className="flex min-w-0 flex-1 flex-col gap-2.5">
              <span aria-hidden="true" className={bar(i)} />
              <span
                className={cn(
                  "text-sm [overflow-wrap:normal]",
                  i === current ? "font-semibold text-foreground" : reached ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {i + 1}. {label}
                {/* The bars say it by colour; this says it in words. */}
                <span className="sr-only">{i < current ? ", completed" : i === current ? ", current step" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {/* Narrow: the same bars in a row, and the step it's on in words. */}
      <div className={cn("flex flex-col gap-2.5", COMPACT_UNTIL[size] ?? "@3xl:hidden")}>
        <div aria-hidden="true" className="flex gap-1.5">
          {steps.map((label, i) => (
            <span key={label} className={bar(i)} />
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Step {at + 1} of {steps.length} · <span className="font-semibold text-foreground">{steps[at]}</span>
          {at + 1 < steps.length && <span> · next, {steps[at + 1]}</span>}
        </p>
      </div>
    </div>
  );
}

export { Stepper };
