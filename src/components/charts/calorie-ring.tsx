"use client";

import * as React from "react";

interface CalorieRingProps {
  consumedKcal: number;
  targetKcal: number;
  proteinG: number;
  proteinTargetG: number;
  carbsG: number;
  carbsTargetG: number;
  fatG: number;
  fatTargetG: number;
}

export function CalorieMacroSummary({
  consumedKcal,
  targetKcal,
  proteinG,
  proteinTargetG,
  carbsG,
  carbsTargetG,
  fatG,
  fatTargetG,
}: CalorieRingProps) {
  const [showRemaining, setShowRemaining] = React.useState(true);

  const safeTarget = Math.max(1, targetKcal);
  const progress = Math.min(1, Math.max(0, consumedKcal / safeTarget));
  const remaining = Math.round(targetKcal - consumedKcal);

  const size = 148;
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const macros = [
    {
      label: "Protein",
      current: Math.round(proteinG),
      target: proteinTargetG,
      colorClass: "bg-macro-protein",
    },
    {
      label: "Carbs",
      current: Math.round(carbsG),
      target: carbsTargetG,
      colorClass: "bg-macro-carbs",
    },
    {
      label: "Fat",
      current: Math.round(fatG),
      target: fatTargetG,
      colorClass: "bg-macro-fat",
    },
  ];

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      {/* Crisp Tactile SVG Calorie Ring */}
      <button
        type="button"
        onClick={() => setShowRemaining((prev) => !prev)}
        title="Tap to toggle Remaining vs Consumed"
        className="relative mx-auto flex shrink-0 items-center justify-center cursor-pointer sm:mx-0"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={
              remaining < -120
                ? "var(--status-recover)"
                : "var(--primary)"
            }
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="num text-2xl font-extrabold tracking-tight text-foreground">
            {showRemaining
              ? Math.abs(remaining).toLocaleString()
              : Math.round(consumedKcal).toLocaleString()}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {showRemaining
              ? remaining >= 0
                ? "kcal left"
                : "kcal over"
              : `of ${targetKcal}`}
          </span>
        </div>
      </button>

      {/* Macro Progress Telemetry */}
      <div className="flex-1 space-y-3">
        {macros.map((m) => {
          const pct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
          return (
            <div key={m.label} className="space-y-1">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-bold text-foreground">{m.label}</span>
                <span className="num font-semibold text-muted-foreground">
                  <strong className="text-foreground">{m.current}g</strong> /{" "}
                  {m.target}g
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all duration-400 ${m.colorClass}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
