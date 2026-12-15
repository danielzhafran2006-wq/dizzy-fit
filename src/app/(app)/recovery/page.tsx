"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import {
  Check,
  CheckCircle,
  Footprints,
  Heartbeat,
  Info,
  MoonStars,
} from "@phosphor-icons/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFitnessStore } from "@/features/platform/fitness-store";
import { usePreferencesStore } from "@/features/platform/use-preferences";
import { calculateReadinessScore } from "@/lib/math/fitness";
import { MUSCLE_GROUPS } from "@/features/workout/exercise-catalog";
import { DAILY_WELLNESS_HABITS } from "@/features/recovery/habits";
import { todayISO } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NumberStepper } from "@/components/ui/number-stepper";

export default function RecoveryPage() {
  const sleepTargetHours = usePreferencesStore((s) => s.sleepTargetHours);
  const recoveryCheckins = useFitnessStore((s) => s.recoveryCheckins);
  const workoutHistory = useFitnessStore((s) => s.workoutHistory);
  const upsertRecoveryCheckin = useFitnessStore((s) => s.upsertRecoveryCheckin);
  const toggleDailyHabit = useFitnessStore((s) => s.toggleDailyHabit);

  const today = todayISO();
  const todayEntry = recoveryCheckins.find((r) => r.loggedDate === today);

  const [sleepHours, setSleepHours] = React.useState(
    todayEntry?.sleepHours ?? 7.5
  );
  const [sleepQuality, setSleepQuality] = React.useState(
    todayEntry?.sleepQuality ?? 4
  );
  const [energyLevel, setEnergyLevel] = React.useState(
    todayEntry?.energyLevel ?? 4
  );
  const [sorenessLevel, setSorenessLevel] = React.useState(
    todayEntry?.sorenessLevel ?? 2
  );
  const [stressLevel, setStressLevel] = React.useState(
    todayEntry?.stressLevel ?? 2
  );
  const [stepsCount, setStepsCount] = React.useState(
    todayEntry?.stepsCount ?? 7500
  );
  const [soreMuscles, setSoreMuscles] = React.useState<string[]>(
    todayEntry?.soreMuscles ?? []
  );
  const [showFormula, setShowFormula] = React.useState(false);

  const [mountNowMs] = React.useState(() => Date.now());

  const { acute7d, chronicWeekly } = React.useMemo(() => {
    const a7 = workoutHistory
      .filter(
        (w) => mountNowMs - new Date(w.completedAt).getTime() <= 7 * 86400_000
      )
      .reduce((acc, w) => acc + w.totalVolumeKg, 0);
    const t28 = workoutHistory
      .filter(
        (w) => mountNowMs - new Date(w.completedAt).getTime() <= 28 * 86400_000
      )
      .reduce((acc, w) => acc + w.totalVolumeKg, 0);
    return { acute7d: a7, chronicWeekly: t28 > 0 ? t28 / 4 : a7 };
  }, [mountNowMs, workoutHistory]);

  const liveReadiness = React.useMemo(
    () =>
      calculateReadinessScore({
        sleepHours,
        sleepTargetHours,
        sleepQuality,
        energyLevel,
        sorenessLevel,
        stressLevel,
        acuteVolume7dKg: acute7d,
        chronicWeeklyBaseline28dKg: chronicWeekly,
      }),
    [
      sleepHours,
      sleepTargetHours,
      sleepQuality,
      energyLevel,
      sorenessLevel,
      stressLevel,
      acute7d,
      chronicWeekly,
    ]
  );

  const chartHistory = React.useMemo(
    () =>
      [...recoveryCheckins]
        .sort((a, b) => a.loggedDate.localeCompare(b.loggedDate))
        .slice(-14)
        .map((r) => ({
          dateLabel: format(parseISO(r.loggedDate), "dd MMM"),
          readiness: r.readinessScore,
          sleep: r.sleepHours,
        })),
    [recoveryCheckins]
  );

  const handleSaveCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    upsertRecoveryCheckin(
      {
        loggedDate: today,
        sleepHours,
        sleepQuality,
        energyLevel,
        sorenessLevel,
        stressLevel,
        stepsCount,
        soreMuscles,
        completedHabits: todayEntry?.completedHabits ?? [],
      },
      sleepTargetHours
    );
    toast.success("Daily readiness check-in saved.");
  };

  const toggleSoreMuscle = (m: string) => {
    setSoreMuscles((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    );
  };

  const completedHabits = todayEntry?.completedHabits ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
          Pillar 04 · Sleep, Fatigue & Habits
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl mt-0.5">
          Recovery & Daily Readiness
        </h1>
      </div>

      {/* Transparent Readiness Telemetry Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`num flex h-16 w-16 items-center justify-center rounded-2xl border-2 text-2xl font-black ${
                  liveReadiness.band === "optimal"
                    ? "border-status-optimal bg-status-optimal/12 text-status-optimal"
                    : liveReadiness.band === "moderate"
                    ? "border-status-moderate bg-status-moderate/12 text-status-moderate"
                    : "border-status-recover bg-status-recover/12 text-status-recover"
                }`}
              >
                {liveReadiness.totalScore}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle>{liveReadiness.headline}</CardTitle>
                  <Badge
                    variant={
                      liveReadiness.band === "optimal"
                        ? "optimal"
                        : liveReadiness.band === "moderate"
                        ? "moderate"
                        : "recover"
                    }
                  >
                    {liveReadiness.band.toUpperCase()}
                  </Badge>
                </div>
                <CardDescription className="mt-1 max-w-xl">
                  {liveReadiness.guidance}
                </CardDescription>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFormula((p) => !p)}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
              {showFormula ? "Hide Formula" : "How It's Calculated"}
            </button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-border bg-background p-3">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                Sleep (40% wt)
              </span>
              <span className="num text-base font-extrabold block mt-0.5">
                {liveReadiness.breakdown.sleepScore} / 100
              </span>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                Recovery (35% wt)
              </span>
              <span className="num text-base font-extrabold block mt-0.5">
                {liveReadiness.breakdown.recoveryScore} / 100
              </span>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                Load ACWR (25% wt)
              </span>
              <span className="num text-base font-extrabold block mt-0.5">
                {liveReadiness.breakdown.acwr}× ({liveReadiness.breakdown.loadScore})
              </span>
            </div>
          </div>

          {showFormula ? (
            <div className="rounded-xl border border-border bg-muted/45 p-3.5 text-xs text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Deterministic Formula (Zero Black-Box AI):</strong>{" "}
              40% comes from last night&apos;s sleep duration against your{" "}
              <span className="num font-semibold text-foreground">
                {sleepTargetHours}h
              </span>{" "}
              target blended with subjective sleep quality. 35% weights energy, muscle freshness (inverse soreness), and nervous-system calm (inverse stress). 25% evaluates your 7-day Acute:Chronic Workload Ratio (optimal zone{" "}
              <span className="num font-semibold text-foreground">0.80–1.25×</span>).
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* 30-Second Daily Check-In Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MoonStars weight="fill" className="h-4.5 w-4.5 text-primary" />
              30-Second Morning Check-In
            </CardTitle>
            <CardDescription>
              Adjust sliders and ratings to log today&apos;s recovery snapshot.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveCheckin} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <NumberStepper
                  label="Sleep Duration"
                  value={sleepHours}
                  onChange={setSleepHours}
                  min={2}
                  max={14}
                  step={0.5}
                  unit="hrs"
                />
                <NumberStepper
                  label="Steps Logged"
                  value={stepsCount}
                  onChange={setStepsCount}
                  min={0}
                  max={45000}
                  step={500}
                />
              </div>

              {(
                [
                  {
                    label: "Sleep Quality",
                    val: sleepQuality,
                    set: setSleepQuality,
                    low: "Restless",
                    high: "Deep",
                  },
                  {
                    label: "Energy & Drive",
                    val: energyLevel,
                    set: setEnergyLevel,
                    low: "Flat",
                    high: "Wired",
                  },
                  {
                    label: "Muscle Soreness",
                    val: sorenessLevel,
                    set: setSorenessLevel,
                    low: "Fresh",
                    high: "DOMS",
                  },
                  {
                    label: "Life / CNS Stress",
                    val: stressLevel,
                    set: setStressLevel,
                    low: "Calm",
                    high: "High",
                  },
                ] as const
              ).map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">
                      {row.label}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      1 = {row.low} · 5 = {row.high}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => row.set(n)}
                        className={`num h-8.5 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer ${
                          row.val === n
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="space-y-1.5">
                <span className="text-xs font-bold block">
                  Sore Muscle Regions (Optional)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {MUSCLE_GROUPS.filter(
                    (m) => m !== "All" && m !== "Cardio"
                  ).map((m) => {
                    const active = soreMuscles.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => toggleSoreMuscle(m)}
                        className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "border-status-recover bg-status-recover/15 text-status-recover"
                            : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" className="w-full">
                <CheckCircle weight="fill" className="h-4 w-4" />
                Save Today&apos;s Readiness Check-In
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Daily Wellness Habits & Readiness History */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Footprints
                      weight="fill"
                      className="h-4.5 w-4.5 text-primary"
                    />
                    Daily Wellness Checklist
                  </CardTitle>
                  <CardDescription>
                    Small recovery non-negotiables compounded daily.
                  </CardDescription>
                </div>
                <Badge variant="primary" className="num">
                  {completedHabits.length} / {DAILY_WELLNESS_HABITS.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {DAILY_WELLNESS_HABITS.map((habit) => {
                const done = completedHabits.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => toggleDailyHabit(today, habit.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      done
                        ? "border-status-optimal/35 bg-status-optimal/8 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{habit.label}</span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                        done
                          ? "border-status-optimal bg-status-optimal text-white"
                          : "border-border bg-card"
                      }`}
                    >
                      {done ? <Check weight="bold" className="h-3.5 w-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heartbeat weight="fill" className="h-4.5 w-4.5 text-primary" />
                14-Day Readiness Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              {chartHistory.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  Save your morning check-in to start plotting readiness trends.
                </p>
              ) : (
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartHistory}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="dateLabel"
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        axisLine={false}
                        tickLine={false}
                        width={32}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="readiness"
                        name="Readiness Score"
                        fill="var(--primary)"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
