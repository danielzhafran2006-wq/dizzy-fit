"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  ArrowRight,
  Barbell,
  BowlFood,
  Check,
  CloudCheck,
  Drop,
  Heartbeat,
  Play,
  Plus,
  Scales,
  Trophy,
} from "@phosphor-icons/react";
import { useFitnessStore } from "@/features/platform/fitness-store";
import { usePreferencesStore } from "@/features/platform/use-preferences";
import { useActiveWorkoutStore } from "@/features/workout/use-active-workout";
import {
  calculateEmaWeightTrend,
  calculateReadinessScore,
  displayWeight,
} from "@/lib/math/fitness";
import { CalorieMacroSummary } from "@/components/charts/calorie-ring";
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

export default function TodayDashboardPage() {
  const router = useRouter();
  const prefs = usePreferencesStore();
  const routines = useFitnessStore((s) => s.routines);
  const workoutHistory = useFitnessStore((s) => s.workoutHistory);
  const foodLogs = useFitnessStore((s) => s.foodLogs);
  const hydrationLogs = useFitnessStore((s) => s.hydrationLogs);
  const bodyMetrics = useFitnessStore((s) => s.bodyMetrics);
  const recoveryCheckins = useFitnessStore((s) => s.recoveryCheckins);
  const userEmail = useFitnessStore((s) => s.userEmail);
  const addHydration = useFitnessStore((s) => s.addHydration);
  const toggleDailyHabit = useFitnessStore((s) => s.toggleDailyHabit);

  const isActive = useActiveWorkoutStore((s) => s.isActive);
  const startWorkout = useActiveWorkoutStore((s) => s.startWorkout);

  const today = todayISO();
  const todayFoods = foodLogs.filter((f) => f.loggedDate === today);
  const fuelTotals = todayFoods.reduce(
    (acc, f) => ({
      kcal: acc.kcal + f.caloriesKcal,
      p: acc.p + f.proteinG,
      c: acc.c + f.carbsG,
      f: acc.f + f.fatG,
    }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );

  const todayWaterMl = hydrationLogs
    .filter((h) => h.loggedDate === today)
    .reduce((acc, h) => acc + h.amountMl, 0);

  const latestCheckin =
    recoveryCheckins.find((r) => r.loggedDate === today) ??
    recoveryCheckins[recoveryCheckins.length - 1];

  const readiness = calculateReadinessScore({
    sleepHours: latestCheckin?.sleepHours ?? 7.5,
    sleepTargetHours: prefs.sleepTargetHours,
    sleepQuality: latestCheckin?.sleepQuality ?? 4,
    energyLevel: latestCheckin?.energyLevel ?? 4,
    sorenessLevel: latestCheckin?.sorenessLevel ?? 2,
    stressLevel: latestCheckin?.stressLevel ?? 2,
  });

  // Suggest next routine in rotation
  const lastSession = workoutHistory[0];
  const nextRoutine = React.useMemo(() => {
    if (routines.length === 0) return null;
    if (!lastSession?.routineId) return routines[0];
    const lastIdx = routines.findIndex((r) => r.id === lastSession.routineId);
    return routines[(lastIdx + 1) % routines.length];
  }, [routines, lastSession]);

  const { points: weightTrend, weeklyDeltaKg } = React.useMemo(
    () =>
      calculateEmaWeightTrend(
        bodyMetrics.map((b) => ({
          date: b.loggedDate,
          weightKg: b.weightKg,
        })),
        7
      ),
    [bodyMetrics]
  );

  const currentTrendKg =
    weightTrend[weightTrend.length - 1]?.trendWeightKg ?? prefs.currentWeightKg;

  const todayHabits =
    recoveryCheckins.find((r) => r.loggedDate === today)?.completedHabits ?? [];

  return (
    <div className="space-y-6">
      {/* Greeting & Sync Status Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="num text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            {format(new Date(), "EEEE, dd MMMM yyyy")}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl mt-0.5">
            Daily Command · {prefs.displayName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {userEmail ? (
            <Badge variant="optimal">
              <CloudCheck weight="fill" className="h-3.5 w-3.5" />
              Synced · {userEmail}
            </Badge>
          ) : (
            <Link href="/login">
              <Badge variant="outline" className="hover:border-primary cursor-pointer">
                Offline Mode · Sign in to Cloud Sync →
              </Badge>
            </Link>
          )}
        </div>
      </div>

      {/* Top Grid: Readiness + Today's Workout */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Readiness Card */}
        <Card className="flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                  <Heartbeat weight="fill" className="h-3.5 w-3.5 text-primary" />
                  Readiness Telemetry
                </span>
                <CardTitle className="mt-1">{readiness.headline}</CardTitle>
              </div>
              <div
                className={`num flex h-12 w-12 items-center justify-center rounded-xl border text-lg font-black ${
                  readiness.band === "optimal"
                    ? "border-status-optimal bg-status-optimal/12 text-status-optimal"
                    : readiness.band === "moderate"
                    ? "border-status-moderate bg-status-moderate/12 text-status-moderate"
                    : "border-status-recover bg-status-recover/12 text-status-recover"
                }`}
              >
                {readiness.totalScore}
              </div>
            </div>
            <CardDescription>{readiness.guidance}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between border-t border-border pt-3">
            <span className="num text-xs text-muted-foreground">
              Sleep{" "}
              <strong className="text-foreground">
                {latestCheckin?.sleepHours ?? 7.5}h
              </strong>{" "}
              · Steps{" "}
              <strong className="text-foreground">
                {(latestCheckin?.stepsCount ?? 0).toLocaleString()}
              </strong>
            </span>
            <Link
              href="/recovery"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              Morning Check-In
              <ArrowRight weight="bold" className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        {/* Next Training Session Card */}
        <Card className="flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                  <Barbell weight="fill" className="h-3.5 w-3.5 text-primary" />
                  Up Next in Rotation
                </span>
                <CardTitle className="mt-1">
                  {nextRoutine ? nextRoutine.title : "Open Strength Session"}
                </CardTitle>
              </div>
              {nextRoutine ? (
                <Badge variant="primary">{nextRoutine.splitTag}</Badge>
              ) : null}
            </div>
            <CardDescription>
              {nextRoutine
                ? `${nextRoutine.exercises.length} programmed movements · ${nextRoutine.exercises
                    .slice(0, 3)
                    .map((e) => e.name)
                    .join(", ")}`
                : "Launch an empty workout logger or build a custom split."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between border-t border-border pt-3">
            {lastSession ? (
              <span className="num text-xs text-muted-foreground flex items-center gap-1">
                <Trophy weight="fill" className="h-3.5 w-3.5 text-status-optimal" />
                Last:{" "}
                <strong className="text-foreground">
                  {displayWeight(lastSession.totalVolumeKg, prefs.weightUnit).toLocaleString()}{" "}
                  {prefs.weightUnit}
                </strong>
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">Ready to log</span>
            )}

            {isActive ? (
              <Button size="sm" onClick={() => router.push("/train/active")}>
                <Play weight="fill" className="h-3.5 w-3.5" />
                Resume Session
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  if (nextRoutine) {
                    startWorkout({
                      title: nextRoutine.title,
                      routineId: nextRoutine.id,
                      exercises: nextRoutine.exercises.map((rex) => ({
                        id: Math.random().toString(36).slice(2, 9),
                        exerciseId: rex.exerciseId,
                        name: rex.name,
                        primaryMuscle: rex.primaryMuscle,
                        equipment: rex.equipment,
                        restTargetSec: rex.restSec,
                        sets: Array.from({ length: rex.targetSets }, (_, i) => ({
                          id: Math.random().toString(36).slice(2, 9),
                          setNumber: i + 1,
                          setType: "working" as const,
                          weightKg: rex.equipment === "Bodyweight" ? 0 : 40,
                          reps: 8,
                          rpe: 8,
                          completed: false,
                        })),
                      })),
                    });
                    router.push("/train/active");
                  } else {
                    router.push("/train");
                  }
                }}
              >
                <Play weight="fill" className="h-3.5 w-3.5" />
                Start Workout
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Fuel & Macro Snapshot */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BowlFood weight="fill" className="h-4.5 w-4.5 text-primary" />
                Today&apos;s Fuel & Macro Balance
              </CardTitle>
              <CardDescription>
                {todayFoods.length} items logged today across meals.
              </CardDescription>
            </div>
            <Link href="/fuel">
              <Button size="sm" variant="soft">
                <Plus weight="bold" className="h-3.5 w-3.5" />
                Log Food
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <CalorieMacroSummary
            consumedKcal={fuelTotals.kcal}
            targetKcal={prefs.caloriesTarget}
            proteinG={fuelTotals.p}
            proteinTargetG={prefs.proteinTargetG}
            carbsG={fuelTotals.c}
            carbsTargetG={prefs.carbsTargetG}
            fatG={fuelTotals.f}
            fatTargetG={prefs.fatTargetG}
          />
        </CardContent>
      </Card>

      {/* Bottom Grid: Hydration + Habits + Body Trend */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Drop weight="fill" className="h-4.5 w-4.5 text-macro-water" />
                Hydration & Body Trend
              </CardTitle>
              <span className="num text-xs font-bold text-muted-foreground">
                {todayWaterMl} / {prefs.waterTargetMl} ml
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-macro-water transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (todayWaterMl / Math.max(1, prefs.waterTargetMl)) * 100
                      )
                    )}%`,
                  }}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="xs"
                  className="num flex-1"
                  onClick={() => {
                    addHydration(today, 250);
                    toast.success("+250 ml water logged.");
                  }}
                >
                  +250 ml Cup
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  className="num flex-1"
                  onClick={() => {
                    addHydration(today, 500);
                    toast.success("+500 ml bottle logged.");
                  }}
                >
                  +500 ml Bottle
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3">
              <div className="flex items-center gap-2.5">
                <Scales weight="fill" className="h-4.5 w-4.5 text-primary" />
                <div>
                  <p className="text-xs font-bold">7-Day EMA Weight Trend</p>
                  <p className="num text-[11px] text-muted-foreground">
                    {weeklyDeltaKg > 0 ? "+" : ""}
                    {displayWeight(weeklyDeltaKg, prefs.weightUnit)}{" "}
                    {prefs.weightUnit} / week
                  </p>
                </div>
              </div>
              <Link
                href="/progress"
                className="num text-sm font-extrabold text-foreground hover:text-primary"
              >
                {displayWeight(currentTrendKg, prefs.weightUnit)}{" "}
                {prefs.weightUnit} →
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>Daily Non-Negotiables</CardTitle>
              <Badge variant="primary" className="num">
                {todayHabits.length} / {DAILY_WELLNESS_HABITS.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {DAILY_WELLNESS_HABITS.slice(0, 4).map((habit) => {
              const done = todayHabits.includes(habit.id);
              return (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => toggleDailyHabit(today, habit.id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    done
                      ? "border-status-optimal/35 bg-status-optimal/8 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{habit.label}</span>
                  <span
                    className={`flex h-4.5 w-4.5 items-center justify-center rounded border ${
                      done
                        ? "border-status-optimal bg-status-optimal text-white"
                        : "border-border bg-card"
                    }`}
                  >
                    {done ? <Check weight="bold" className="h-3 w-3" /> : null}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
