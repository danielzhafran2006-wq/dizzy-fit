"use client";

import * as React from "react";
import { format, subDays } from "date-fns";

interface ConsistencyHeatmapProps {
  workoutDates: Set<string>;
  nutritionDates: Set<string>;
}

export function ConsistencyHeatmap({
  workoutDates,
  nutritionDates,
}: ConsistencyHeatmapProps) {
  const days = React.useMemo(() => {
    const list: { iso: string; label: string; score: number }[] = [];
    for (let i = 83; i >= 0; i--) {
      const d = subDays(new Date(), i);
      const iso = format(d, "yyyy-MM-dd");
      const trained = workoutDates.has(iso) ? 2 : 0;
      const fueled = nutritionDates.has(iso) ? 1 : 0;
      list.push({
        iso,
        label: format(d, "dd MMM"),
        score: trained + fueled,
      });
    }
    return list;
  }, [workoutDates, nutritionDates]);

  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="space-y-2.5">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {weeks.map((week, wIdx) => (
          <div key={wIdx} className="grid grid-rows-7 gap-1.5">
            {week.map((day) => {
              const color =
                day.score === 3
                  ? "bg-primary"
                  : day.score === 2
                  ? "bg-primary/70"
                  : day.score === 1
                  ? "bg-primary/30"
                  : "bg-muted";
              return (
                <div
                  key={day.iso}
                  title={`${day.label}: ${
                    day.score === 3
                      ? "Trained + Fueled"
                      : day.score === 2
                      ? "Trained"
                      : day.score === 1
                      ? "Nutrition Logged"
                      : "Rest / No Log"
                  }`}
                  className={`h-3.5 w-3.5 rounded-[3px] border border-border/40 ${color}`}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Past 12 Weeks</span>
        <div className="flex items-center gap-1.5">
          <span>Rest</span>
          <span className="h-2.5 w-2.5 rounded-xs bg-muted border border-border" />
          <span className="h-2.5 w-2.5 rounded-xs bg-primary/35" />
          <span className="h-2.5 w-2.5 rounded-xs bg-primary/70" />
          <span className="h-2.5 w-2.5 rounded-xs bg-primary" />
          <span>Trained + Fueled</span>
        </div>
      </div>
    </div>
  );
}
