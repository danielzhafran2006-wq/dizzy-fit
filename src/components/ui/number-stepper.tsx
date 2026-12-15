"use client";

import * as React from "react";
import { NumberField } from "@base-ui/react/number-field";
import { Minus, Plus } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

interface NumberStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  label?: string;
  className?: string;
  compact?: boolean;
}

/**
 * Tactile open-source Base UI NumberField stepper built for one-thumb gym & kitchen entry.
 */
export function NumberStepper({
  value,
  onChange,
  min = 0,
  max = 9999,
  step = 1,
  unit,
  label,
  className,
  compact = false,
}: NumberStepperProps) {
  return (
    <NumberField.Root
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={(val) => {
        if (typeof val === "number" && !Number.isNaN(val)) {
          onChange(val);
        }
      }}
      className={cn("flex flex-col gap-1", className)}
    >
      {label ? (
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      ) : null}
      <NumberField.Group
        className={cn(
          "inline-flex items-center rounded-lg border border-border bg-background overflow-hidden",
          compact ? "h-8.5" : "h-10"
        )}
      >
        <NumberField.Decrement
          aria-label="Decrease"
          className={cn(
            "flex items-center justify-center h-full text-muted-foreground hover:text-foreground hover:bg-muted active:bg-elevated transition-colors cursor-pointer",
            compact ? "w-7" : "w-9"
          )}
        >
          <Minus weight="bold" className="w-3.5 h-3.5" />
        </NumberField.Decrement>
        <div className="flex items-center justify-center flex-1 px-1.5 min-w-0">
          <NumberField.Input
            className={cn(
              "num w-full bg-transparent text-center font-semibold text-foreground focus:outline-none",
              compact ? "text-xs" : "text-sm"
            )}
          />
          {unit ? (
            <span className="text-[11px] text-muted-foreground font-medium ml-0.5 select-none">
              {unit}
            </span>
          ) : null}
        </div>
        <NumberField.Increment
          aria-label="Increase"
          className={cn(
            "flex items-center justify-center h-full text-muted-foreground hover:text-foreground hover:bg-muted active:bg-elevated transition-colors cursor-pointer",
            compact ? "w-7" : "w-9"
          )}
        >
          <Plus weight="bold" className="w-3.5 h-3.5" />
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  );
}
