import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45 active:scale-[0.985] cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground hover:opacity-92 border border-transparent",
        soft: "bg-primary-soft text-primary hover:opacity-90 border border-primary/20",
        secondary:
          "bg-elevated text-foreground border border-border hover:border-border-strong",
        outline:
          "bg-card text-foreground border border-border hover:bg-muted/70 hover:border-border-strong",
        ghost: "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70",
        destructive:
          "bg-status-recover text-white hover:opacity-90 border border-transparent",
      },
      size: {
        xs: "h-7 px-2.5 text-xs rounded-md",
        sm: "h-8.5 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-11.5 px-5 text-base",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
