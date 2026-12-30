import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { Badge } from "./badge";
import { cn } from "@/lib/utils";

const statusBadgeVariants = cva("font-medium capitalize", {
  variants: {
    tone: {
      success:
        "border-emerald-500/25 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400",
      danger:
        "border-red-500/25 bg-red-500/15 text-red-700 hover:bg-red-500/20 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-400",
      warning:
        "border-amber-500/25 bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400",
      hollow:
        "border-border bg-transparent text-muted-foreground hover:bg-muted/50",
    },
  },
  defaultVariants: {
    tone: "hollow",
  },
});

type StatusTone = NonNullable<VariantProps<typeof statusBadgeVariants>["tone"]>;

// Group raw status strings into visual tones
const STATUS_GROUPS: Record<StatusTone, readonly string[]> = {
  success: [
    "active",
    "success",
    "succeeded",
    "accepted",
    "published",
    "completed",
    "verified",
    "approved",
    "passed",
    "enabled",
  ],
  danger: [
    "failed",
    "failure",
    "error",
    "rejected",
    "revoked",
    "expired",
    "suspended",
    "banned",
    "wrong_answer",
    "runtime_error",
    "time_limit",
    "compilation_error",
    "cancelled",
    "canceled",
  ],
  warning: [
    "pending",
    "processing",
    "in_queue",
    "running",
    "invited",
    "in_progress",
    "review",
  ],
  hollow: [
    "draft",
    "inactive",
    "archived",
    "disabled",
    "unverified",
    "none",
    "unknown",
  ],
};

const STATUS_TO_TONE = new Map<string, StatusTone>(
  (
    Object.entries(STATUS_GROUPS) as Array<[StatusTone, readonly string[]]>
  ).flatMap(([tone, statuses]) => statuses.map((s) => [s, tone] as const)),
);

export function resolveStatusTone(status: string): StatusTone {
  const normalized = status
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  return STATUS_TO_TONE.get(normalized) ?? "hollow";
}

export interface StatusBadgeProps extends Omit<
  React.ComponentProps<typeof Badge>,
  "variant"
> {
  status: string;
  /** Optional override for the visible text (defaults to humanized status) */
  label?: React.ReactNode;
  /** Optional dot indicator on the left */
  showDot?: boolean;
}

const DOT_COLORS: Record<StatusTone, string> = {
  success: "bg-emerald-500",
  danger: "bg-red-500",
  warning: "bg-amber-500",
  hollow: "bg-muted-foreground/60",
};

export function StatusBadge({
  status,
  label,
  showDot = false,
  className,
  ...props
}: StatusBadgeProps) {
  const tone = resolveStatusTone(status);
  const displayText = label ?? status.replace(/[_-]+/g, " ").toLowerCase();

  return (
    <Badge
      variant="outline"
      className={cn(statusBadgeVariants({ tone }), className)}
      {...props}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className={cn("mr-1.5 size-1.5 rounded-full", DOT_COLORS[tone])}
        />
      )}
      {displayText}
    </Badge>
  );
}
