"use client";

import * as React from "react";

interface MuscleMapProps {
  setsByMuscle: Record<string, number>;
}

function getFillForSets(sets: number): string {
  if (sets >= 10) return "var(--primary)";
  if (sets >= 5) return "color-mix(in oklab, var(--primary) 65%, var(--muted))";
  if (sets >= 1) return "color-mix(in oklab, var(--primary) 35%, var(--muted))";
  return "var(--muted)";
}

export function MuscleMapSvg({ setsByMuscle }: MuscleMapProps) {
  const [selected, setSelected] = React.useState<string>("Chest");
  const getSets = (m: string) => setsByMuscle[m] ?? 0;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-2 gap-6 w-full max-w-sm">
        {/* ANTERIOR */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
            Anterior
          </span>
          <svg viewBox="0 0 140 260" className="h-56 w-auto">
            {/* Head */}
            <circle cx="70" cy="24" r="14" fill="var(--border-strong)" />
            {/* Shoulders */}
            <g
              onClick={() => setSelected("Shoulders")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="25"
                y="46"
                width="20"
                height="22"
                rx="8"
                fill={getFillForSets(getSets("Shoulders"))}
              />
              <rect
                x="95"
                y="46"
                width="20"
                height="22"
                rx="8"
                fill={getFillForSets(getSets("Shoulders"))}
              />
            </g>
            {/* Chest */}
            <g
              onClick={() => setSelected("Chest")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="47"
                y="46"
                width="21"
                height="26"
                rx="5"
                fill={getFillForSets(getSets("Chest"))}
              />
              <rect
                x="72"
                y="46"
                width="21"
                height="26"
                rx="5"
                fill={getFillForSets(getSets("Chest"))}
              />
            </g>
            {/* Biceps */}
            <g
              onClick={() => setSelected("Biceps")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="23"
                y="71"
                width="16"
                height="34"
                rx="6"
                fill={getFillForSets(getSets("Biceps"))}
              />
              <rect
                x="101"
                y="71"
                width="16"
                height="34"
                rx="6"
                fill={getFillForSets(getSets("Biceps"))}
              />
            </g>
            {/* Forearms */}
            <rect x="20" y="108" width="14" height="32" rx="5" fill="var(--border)" />
            <rect x="106" y="108" width="14" height="32" rx="5" fill="var(--border)" />
            {/* Core */}
            <g
              onClick={() => setSelected("Core")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="50"
                y="75"
                width="40"
                height="46"
                rx="6"
                fill={getFillForSets(getSets("Core"))}
              />
            </g>
            {/* Quads */}
            <g
              onClick={() => setSelected("Quads")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="46"
                y="126"
                width="21"
                height="62"
                rx="8"
                fill={getFillForSets(getSets("Quads"))}
              />
              <rect
                x="73"
                y="126"
                width="21"
                height="62"
                rx="8"
                fill={getFillForSets(getSets("Quads"))}
              />
            </g>
            {/* Lower Legs */}
            <g
              onClick={() => setSelected("Calves")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="48"
                y="193"
                width="17"
                height="52"
                rx="7"
                fill={getFillForSets(getSets("Calves"))}
              />
              <rect
                x="75"
                y="193"
                width="17"
                height="52"
                rx="7"
                fill={getFillForSets(getSets("Calves"))}
              />
            </g>
          </svg>
        </div>

        {/* POSTERIOR */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
            Posterior
          </span>
          <svg viewBox="0 0 140 260" className="h-56 w-auto">
            <circle cx="70" cy="24" r="14" fill="var(--border-strong)" />
            {/* Rear Delts */}
            <g
              onClick={() => setSelected("Shoulders")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="25"
                y="46"
                width="20"
                height="20"
                rx="8"
                fill={getFillForSets(getSets("Shoulders"))}
              />
              <rect
                x="95"
                y="46"
                width="20"
                height="20"
                rx="8"
                fill={getFillForSets(getSets("Shoulders"))}
              />
            </g>
            {/* Back / Lats / Traps */}
            <g
              onClick={() => setSelected("Back")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="46"
                y="46"
                width="48"
                height="62"
                rx="8"
                fill={getFillForSets(getSets("Back"))}
              />
            </g>
            {/* Triceps */}
            <g
              onClick={() => setSelected("Triceps")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="23"
                y="69"
                width="16"
                height="35"
                rx="6"
                fill={getFillForSets(getSets("Triceps"))}
              />
              <rect
                x="101"
                y="69"
                width="16"
                height="35"
                rx="6"
                fill={getFillForSets(getSets("Triceps"))}
              />
            </g>
            <rect x="20" y="108" width="14" height="32" rx="5" fill="var(--border)" />
            <rect x="106" y="108" width="14" height="32" rx="5" fill="var(--border)" />
            {/* Glutes */}
            <g
              onClick={() => setSelected("Glutes")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="47"
                y="111"
                width="22"
                height="25"
                rx="8"
                fill={getFillForSets(getSets("Glutes"))}
              />
              <rect
                x="71"
                y="111"
                width="22"
                height="25"
                rx="8"
                fill={getFillForSets(getSets("Glutes"))}
              />
            </g>
            {/* Hamstrings */}
            <g
              onClick={() => setSelected("Hamstrings")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="47"
                y="139"
                width="20"
                height="50"
                rx="7"
                fill={getFillForSets(getSets("Hamstrings"))}
              />
              <rect
                x="73"
                y="139"
                width="20"
                height="50"
                rx="7"
                fill={getFillForSets(getSets("Hamstrings"))}
              />
            </g>
            {/* Calves */}
            <g
              onClick={() => setSelected("Calves")}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x="48"
                y="193"
                width="18"
                height="52"
                rx="8"
                fill={getFillForSets(getSets("Calves"))}
              />
              <rect
                x="74"
                y="193"
                width="18"
                height="52"
                rx="8"
                fill={getFillForSets(getSets("Calves"))}
              />
            </g>
          </svg>
        </div>
      </div>

      <div className="flex w-full items-center justify-between rounded-lg border border-border bg-background px-3.5 py-2 text-xs">
        <span className="font-bold text-foreground">
          Selected: {selected}
        </span>
        <span className="num font-extrabold text-primary">
          {getSets(selected)} working sets (last 7d)
        </span>
      </div>
    </div>
  );
}
