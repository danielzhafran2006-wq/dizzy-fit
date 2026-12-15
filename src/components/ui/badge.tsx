import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-tight border",
  {
    variants: {
      variant: {
        neutral: "bg-muted text-foreground border-border",
        primary: "bg-primary-soft text-primary border-primary/20",
        optimal:
          "bg-status-optimal/12 text-status-optimal border-status-optimal/25",
        moderate:
          "bg-status-moderate/14 text-status-moderate border-status-moderate/30",
        recover:
          "bg-status-recover/12 text-status-recover border-status-recover/25",
        outline: "bg-transparent text-muted-foreground border-border",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
