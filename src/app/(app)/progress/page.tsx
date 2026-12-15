"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import {
  Camera,
  Plus,
  Ruler,
  Scales,
  Trash,
  TrendDown,
  TrendUp,
  Trophy,
} from "@phosphor-icons/react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFitnessStore } from "@/features/platform/fitness-store";
import { usePreferencesStore } from "@/features/platform/use-preferences";
import {
  calculateEmaWeightTrend,
  cmToIn,
  displayWeight,
  inToCm,
  toCanonicalKg,
} from "@/lib/math/fitness";
import { MuscleMapSvg } from "@/components/charts/muscle-map-svg";
import { ConsistencyHeatmap } from "@/components/charts/consistency-heatmap";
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
import { DrawerSheet } from "@/components/ui/drawer-sheet";
import { NumberStepper } from "@/components/ui/number-stepper";

export default function ProgressPage() {
  const weightUnit = usePreferencesStore((s) => s.weightUnit);
  const lengthUnit = usePreferencesStore((s) => s.lengthUnit);

  const bodyMetrics = useFitnessStore((s) => s.bodyMetrics);
  const workoutHistory = useFitnessStore((s) => s.workoutHistory);
  const foodLogs = useFitnessStore((s) => s.foodLogs);
  const progressPhotos = useFitnessStore((s) => s.progressPhotos);
  const upsertBodyMetric = useFitnessStore((s) => s.upsertBodyMetric);
  const addProgressPhoto = useFitnessStore((s) => s.addProgressPhoto);
  const deleteProgressPhoto = useFitnessStore((s) => s.deleteProgressPhoto);

  // Weigh-in & Tape Sheet
  const [metricSheetOpen, setMetricSheetOpen] = React.useState(false);
  const latestMetric = bodyMetrics[bodyMetrics.length - 1];
  const [inputWeight, setInputWeight] = React.useState(() =>
    displayWeight(latestMetric?.weightKg ?? 74, weightUnit)
  );
  const [inputBf, setInputBf] = React.useState(
    latestMetric?.bodyFatPct ?? 15.0
  );
  const [inputWaist, setInputWaist] = React.useState(() =>
    lengthUnit === "in"
      ? cmToIn(latestMetric?.waistCm ?? 80)
      : latestMetric?.waistCm ?? 80
  );
  const [inputChest, setInputChest] = React.useState(() =>
    lengthUnit === "in"
      ? cmToIn(latestMetric?.chestCm ?? 102)
      : latestMetric?.chestCm ?? 102
  );
  const [inputArm, setInputArm] = React.useState(() =>
    lengthUnit === "in"
      ? cmToIn(latestMetric?.armCm ?? 37)
      : latestMetric?.armCm ?? 37
  );

  // Photo compare slider
  const [compareSplit, setCompareSplit] = React.useState(50);
  const [photoPose, setPhotoPose] = React.useState<"front" | "side" | "back">(
    "front"
  );

  // 7-day EMA weight smoothing
  const { points: weightTrendPoints, weeklyDeltaKg } = React.useMemo(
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

  const chartWeightData = React.useMemo(
    () =>
      weightTrendPoints.map((pt) => ({
        dateLabel: format(parseISO(pt.date), "dd MMM"),
        scale: displayWeight(pt.weightKg, weightUnit),
        trend: displayWeight(pt.trendWeightKg, weightUnit),
      })),
    [weightTrendPoints, weightUnit]
  );

  const [mountNowMs] = React.useState(() => Date.now());

  // Weekly sets per muscle group (last 7 days)
  const setsByMuscle = React.useMemo(() => {
    const counts: Record<string, number> = {};
    const cutoff = mountNowMs - 7 * 86400_000;
    for (const session of workoutHistory) {
      if (new Date(session.completedAt).getTime() < cutoff) continue;
      for (const ex of session.exercises) {
        const workingSets = ex.sets.filter((s) => s.setType !== "warmup").length;
        counts[ex.primaryMuscle] =
          (counts[ex.primaryMuscle] ?? 0) + workingSets;
      }
    }
    return counts;
  }, [mountNowMs, workoutHistory]);

  // Exercise 1RM trajectories & Personal Records Wall
  const exerciseNamesPerformed = React.useMemo(() => {
    const names = new Set<string>();
    for (const w of workoutHistory) {
      for (const ex of w.exercises) {
        names.add(ex.name);
      }
    }
    return Array.from(names);
  }, [workoutHistory]);

  const [selectedLift, setSelectedLift] = React.useState<string>("");
  const activeLift = selectedLift || exerciseNamesPerformed[0] || "";

  const lift1RmSeries = React.useMemo(() => {
    if (!activeLift) return [];
    const chronological = [...workoutHistory].sort((a, b) =>
      a.completedAt.localeCompare(b.completedAt)
    );
    const pts: { date: string; est1Rm: number }[] = [];
    for (const w of chronological) {
      const match = w.exercises.find((e) => e.name === activeLift);
      if (!match || match.sets.length === 0) continue;
      const max1Rm = Math.max(...match.sets.map((s) => s.estimated1RmKg));
      if (max1Rm > 0) {
        pts.push({
          date: format(new Date(w.completedAt), "dd MMM"),
          est1Rm: displayWeight(max1Rm, weightUnit),
        });
      }
    }
    return pts;
  }, [activeLift, workoutHistory, weightUnit]);

  const prWall = React.useMemo(() => {
    const map = new Map<
      string,
      { name: string; best1RmKg: number; bestSetLabel: string; date: string }
    >();
    for (const w of workoutHistory) {
      for (const ex of w.exercises) {
        for (const s of ex.sets) {
          if (s.estimated1RmKg <= 0) continue;
          const prev = map.get(ex.name);
          if (!prev || s.estimated1RmKg > prev.best1RmKg) {
            map.set(ex.name, {
              name: ex.name,
              best1RmKg: s.estimated1RmKg,
              bestSetLabel: `${displayWeight(s.weightKg, weightUnit)} ${weightUnit} × ${s.reps}`,
              date: format(new Date(w.completedAt), "dd MMM yyyy"),
            });
          }
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.best1RmKg - a.best1RmKg);
  }, [workoutHistory, weightUnit]);

  const workoutDatesSet = React.useMemo(
    () =>
      new Set(
        workoutHistory.map((w) => format(new Date(w.completedAt), "yyyy-MM-dd"))
      ),
    [workoutHistory]
  );

  const nutritionDatesSet = React.useMemo(
    () => new Set(foodLogs.map((f) => f.loggedDate)),
    [foodLogs]
  );

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    upsertBodyMetric({
      loggedDate: todayISO(),
      weightKg: toCanonicalKg(inputWeight, weightUnit),
      bodyFatPct: inputBf,
      waistCm: lengthUnit === "in" ? inToCm(inputWaist) : inputWaist,
      chestCm: lengthUnit === "in" ? inToCm(inputChest) : inputChest,
      armCm: lengthUnit === "in" ? inToCm(inputArm) : inputArm,
    });
    setMetricSheetOpen(false);
    toast.success("Body metrics updated.");
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/webp", 0.82);
        addProgressPhoto({
          loggedDate: todayISO(),
          poseTag: photoPose,
          dataUrl: compressed,
          weightKg: latestMetric?.weightKg ?? null,
        });
        toast.success("Private check-in photo saved.");
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const latestTrend =
    weightTrendPoints[weightTrendPoints.length - 1]?.trendWeightKg ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Pillar 03 · Smoothed Mass, Volume & PRs
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl mt-0.5">
            Body & Strength Analytics
          </h1>
        </div>

        <Button onClick={() => setMetricSheetOpen(true)}>
          <Plus weight="bold" className="h-4 w-4" />
          Log Weigh-In & Tape
        </Button>
      </div>

      {/* Body Weight & 7-Day EMA Trend */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Scales weight="fill" className="h-4.5 w-4.5 text-primary" />
                Scale Weight vs 7-Day EMA Trend
              </CardTitle>
              <CardDescription>
                Exponential moving average filters out daily water and glycogen fluctuations.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {latestTrend > 0 ? (
                <Badge variant="neutral" className="num">
                  Trend {displayWeight(latestTrend, weightUnit)} {weightUnit}
                </Badge>
              ) : null}
              <Badge
                variant={weeklyDeltaKg <= 0 ? "optimal" : "primary"}
                className="num"
              >
                {weeklyDeltaKg <= 0 ? (
                  <TrendDown weight="bold" className="h-3 w-3" />
                ) : (
                  <TrendUp weight="bold" className="h-3 w-3" />
                )}
                {weeklyDeltaKg > 0 ? "+" : ""}
                {displayWeight(weeklyDeltaKg, weightUnit)} {weightUnit}/wk
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {chartWeightData.length < 2 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              Log at least 2 weigh-ins to plot your smoothed EMA trend curve.
            </p>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartWeightData}>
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
                    domain={["dataMin - 0.8", "dataMax + 0.8"]}
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    axisLine={false}
                    tickLine={false}
                    width={42}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="scale"
                    name={`Raw Scale (${weightUnit})`}
                    stroke="var(--muted-foreground)"
                    strokeWidth={1.25}
                    strokeDasharray="3 3"
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="trend"
                    name={`7d EMA Trend (${weightUnit})`}
                    stroke="var(--primary)"
                    strokeWidth={2.75}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Tape Measurements Strip */}
          {latestMetric ? (
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 border-t border-border pt-4">
              {[
                {
                  label: "Body Fat",
                  val: latestMetric.bodyFatPct
                    ? `${latestMetric.bodyFatPct}%`
                    : "—",
                },
                {
                  label: "Waist",
                  val: latestMetric.waistCm
                    ? `${
                        lengthUnit === "in"
                          ? cmToIn(latestMetric.waistCm)
                          : latestMetric.waistCm
                      } ${lengthUnit}`
                    : "—",
                },
                {
                  label: "Chest",
                  val: latestMetric.chestCm
                    ? `${
                        lengthUnit === "in"
                          ? cmToIn(latestMetric.chestCm)
                          : latestMetric.chestCm
                      } ${lengthUnit}`
                    : "—",
                },
                {
                  label: "Arm",
                  val: latestMetric.armCm
                    ? `${
                        lengthUnit === "in"
                          ? cmToIn(latestMetric.armCm)
                          : latestMetric.armCm
                      } ${lengthUnit}`
                    : "—",
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-border bg-background px-3 py-2"
                >
                  <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                    <Ruler className="h-3 w-3" />
                    {m.label}
                  </span>
                  <span className="num text-sm font-extrabold block mt-0.5">
                    {m.val}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Muscle Group Volume & SVG Anatomical Map */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>7-Day Muscle Volume Heatmap</CardTitle>
            <CardDescription>
              Tap any anterior or posterior muscle region to inspect hard working sets.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MuscleMapSvg setsByMuscle={setsByMuscle} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Estimated 1RM Progression</CardTitle>
                <CardDescription>
                  Epley-modeled peak strength trajectory per movement.
                </CardDescription>
              </div>
              {exerciseNamesPerformed.length > 0 ? (
                <select
                  value={activeLift}
                  onChange={(e) => setSelectedLift(e.target.value)}
                  className="max-w-44 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-bold"
                >
                  {exerciseNamesPerformed.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {lift1RmSeries.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                Log working sets in Train to track estimated 1RM curves.
              </p>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lift1RmSeries}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={["dataMin - 5", "dataMax + 5"]}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                      width={40}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="est1Rm"
                      name={`Est. 1RM (${weightUnit})`}
                      stroke="var(--primary)"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Personal Records Wall */}
            <div className="space-y-2 border-t border-border pt-3">
              <p className="text-xs font-bold flex items-center gap-1.5">
                <Trophy weight="fill" className="h-4 w-4 text-status-optimal" />
                Personal Records Wall
              </p>
              <div className="max-h-36 space-y-1.5 overflow-y-auto">
                {prWall.map((pr) => (
                  <div
                    key={pr.name}
                    className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
                  >
                    <span className="font-semibold truncate mr-2">
                      {pr.name}
                    </span>
                    <span className="num shrink-0 font-bold text-foreground">
                      {pr.bestSetLabel}{" "}
                      <span className="text-muted-foreground font-normal">
                        (1RM {displayWeight(pr.best1RmKg, weightUnit)})
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Consistency Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>12-Week Discipline Matrix</CardTitle>
          <CardDescription>
            Combined training and nutrition adherence across the past 84 days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConsistencyHeatmap
            workoutDates={workoutDatesSet}
            nutritionDates={nutritionDatesSet}
          />
        </CardContent>
      </Card>

      {/* Private Progress Photos & Before/After Slider */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Private Progress Photo Vault</CardTitle>
              <CardDescription>
                Compressed client-side; supports side-by-side slider comparison when 2+ check-ins exist.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={photoPose}
                onChange={(e) =>
                  setPhotoPose(e.target.value as "front" | "side" | "back")
                }
                className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs font-bold capitalize"
              >
                <option value="front">Front Pose</option>
                <option value="side">Side Pose</option>
                <option value="back">Back Pose</option>
              </select>
              <label className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground hover:opacity-92 cursor-pointer">
                <Camera weight="bold" className="h-4 w-4" />
                Add Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {progressPhotos.length >= 2 ? (
            <div className="space-y-2">
              <p className="text-xs font-bold">
                Before / After Comparison Slider
              </p>
              <div className="relative mx-auto aspect-[3/4] max-w-xs overflow-hidden rounded-xl border border-border select-none">
                {/* Latest (After) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={progressPhotos[0].dataUrl}
                  alt="Latest check-in"
                  className="h-full w-full object-cover"
                />
                {/* Earliest (Before) clipped */}
                <div
                  className="absolute inset-0 overflow-hidden border-r-2 border-primary"
                  style={{ width: `${compareSplit}%` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={progressPhotos[progressPhotos.length - 1].dataUrl}
                    alt="Baseline check-in"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <input
                type="range"
                min={5}
                max={95}
                value={compareSplit}
                onChange={(e) => setCompareSplit(Number(e.target.value))}
                aria-label="Before and after split slider"
                className="mx-auto block w-full max-w-xs accent-[var(--primary)]"
              />
            </div>
          ) : null}

          {progressPhotos.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border py-8 text-center text-xs text-muted-foreground">
              No progress photos uploaded yet. Upload 2+ check-ins to unlock the interactive Before/After comparison slider.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {progressPhotos.map((p) => (
                <div
                  key={p.id}
                  className="group relative overflow-hidden rounded-xl border border-border bg-background"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.dataUrl}
                    alt={`${p.poseTag} check-in`}
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <div className="flex items-center justify-between px-2.5 py-2 text-[11px]">
                    <div>
                      <span className="font-bold capitalize block">
                        {p.poseTag}
                      </span>
                      <span className="num text-muted-foreground">
                        {p.loggedDate}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteProgressPhoto(p.id)}
                      className="text-muted-foreground hover:text-status-recover cursor-pointer"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* LOG WEIGH-IN & TAPE SHEET */}
      <DrawerSheet
        open={metricSheetOpen}
        onOpenChange={setMetricSheetOpen}
        title="Log Body Weight & Tape"
        description="Updates today's weigh-in and recalculates your 7-day EMA trend."
      >
        <form onSubmit={handleSaveMetrics} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <NumberStepper
              label={`Morning Weight (${weightUnit})`}
              value={inputWeight}
              onChange={setInputWeight}
              step={0.1}
              min={30}
              max={450}
              unit={weightUnit}
            />
            <NumberStepper
              label="Body Fat Est. (%)"
              value={inputBf}
              onChange={setInputBf}
              step={0.2}
              min={3}
              max={55}
              unit="%"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <NumberStepper
              label={`Waist (${lengthUnit})`}
              value={inputWaist}
              onChange={setInputWaist}
              step={0.5}
              unit={lengthUnit}
            />
            <NumberStepper
              label={`Chest (${lengthUnit})`}
              value={inputChest}
              onChange={setInputChest}
              step={0.5}
              unit={lengthUnit}
            />
            <NumberStepper
              label={`Arm (${lengthUnit})`}
              value={inputArm}
              onChange={setInputArm}
              step={0.25}
              unit={lengthUnit}
            />
          </div>

          <Button type="submit" className="w-full">
            Save Today&apos;s Check-In
          </Button>
        </form>
      </DrawerSheet>
    </div>
  );
}
