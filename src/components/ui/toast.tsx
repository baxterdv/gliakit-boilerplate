import * as React from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The icon's disc and its glyph. The info disc is the brand's fill under its own label colour; a status disc takes
 * black or white by how light its colour is (the same in any theme or palette): a white glyph on the dark theme's
 * green or amber read at about 2:1.
 */
const ON_STATUS = "text-[oklch(from_var(--disc)_clamp(0,(0.68-l)*1000,1)_0_0)]";
const iconBg = {
  info: "bg-primary-strong text-primary-foreground",
  success: `bg-diff-add [--disc:var(--diff-add)] ${ON_STATUS}`,
  warning: `bg-warning [--disc:var(--warning)] ${ON_STATUS}`,
  error: `bg-destructive [--disc:var(--destructive)] ${ON_STATUS}`,
} as const;

const glyphs = { info: "i", success: "✓", warning: "!", error: "✕" } as const;

interface ToastProps extends React.ComponentProps<"div"> {
  variant?: keyof typeof iconBg;
  onDismiss?: () => void;
}

/**
 * Toast — transient notification with status icon, message, and dismiss.
 * Presentational; wire it to your notification state (or a portal) as needed.
 */
function Toast({
  variant = "info",
  onDismiss,
  className,
  children,
  ...props
}: ToastProps) {
  return (
    <div
      role="status"
      data-slot="toast"
      className={cn(
        "flex w-fit min-w-64 items-center gap-2.5 rounded-lg border border-border bg-card py-2.5 pr-2.5 pl-3 shadow-md",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
          iconBg[variant],
        )}
      >
        {glyphs[variant]}
      </span>
      <span className="flex-1 text-sm text-foreground">{children}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

export { Toast };
