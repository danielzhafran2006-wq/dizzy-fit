"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Barbell,
  Calculator,
  Check,
  CheckCircle,
  MagnifyingGlass,
  Plus,
  Timer,
  Trash,
  Trophy,
  X,
} from "@phosphor-icons/react";
import {
  useActiveWorkoutStore,
  type SetType,
} from "@/features/workout/use-active-workout";
import {
  useFitnessStore,
  type CompletedWorkoutSession,
} from "@/features/platform/fitness-store";
import { usePreferencesStore } from "@/features/platform/use-preferences";
import { SYSTEM_EXERCISES } from "@/features/workout/exercise-catalog";
import {
  calculatePlateBreakdown,
  displayWeight,
  estimateOneRepMax,
  toCanonicalKg,
} from "@/lib/math/fitness";
import { cn, formatDuration } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DrawerSheet } from "@/components/ui/drawer-sheet";
import { NumberStepper } from "@/components/ui/number-stepper";

const SET_TYPE_CYCLE: SetType[] = ["working", "warmup", "drop", "failure"];
const SET_TYPE_SHORT: Record<SetType, { label: string; style: string }> = {
  working: { label: "N", style: "bg-muted text-foreground" },
  warmup: { label: "W", style: "bg-status-moderate/15 text-status-moderate" },
  drop: { label: "D", style: "bg-macro-protein/15 text-macro-protein" },
  failure: { label: "F", style: "bg-status-recover/15 text-status-recover" },
};

function playRestChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
    if ("vibrate" in navigator) {
      navigator.vibrate([120, 60, 120]);
    }
  } catch {
    // Audio playback blocked before interaction
  }
}

export default function ActiveWorkoutPage() {
  const router = useRouter();
  const weightUnit = usePreferencesStore((s) => s.weightUnit);

  const active = useActiveWorkoutStore();
  const customExercises = useFitnessStore((s) => s.customExercises);
  const workoutHistory = useFitnessStore((s) => s.workoutHistory);
  const completeWorkoutSession = useFitnessStore(
    (s) => s.completeWorkoutSession
  );

  const [now, setNow] = React.useState(() => Date.now());
  const [addExOpen, setAddExOpen] = React.useState(false);
  const [exQuery, setExQuery] = React.useState("");

  // Plate Calculator Sheet
  const [plateOpen, setPlateOpen] = React.useState(false);
  const [plateWeight, setPlateWeight] = React.useState(
    weightUnit === "lb" ? 225 : 100
  );

  // Completed Summary Sheet
  const [summarySession, setSummarySession] =
    React.useState<CompletedWorkoutSession | null>(null);

  const chimePlayedRef = React.useRef(false);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      const restEnd = useActiveWorkoutStore.getState().restEndsAtMs;
      if (restEnd && current >= restEnd) {
        if (!chimePlayedRef.current) {
          chimePlayedRef.current = true;
          playRestChime();
          toast.success("Rest complete — ready for your next set.");
        }
        useActiveWorkoutStore.getState().skipRestTimer();
      } else if (restEnd && current < restEnd) {
        chimePlayedRef.current = false;
      }
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  const allExercises = React.useMemo(
    () => [...customExercises, ...SYSTEM_EXERCISES],
    [customExercises]
  );

  const filteredCatalog = React.useMemo(() => {
    const q = exQuery.trim().toLowerCase();
    if (!q) return allExercises;
    return allExercises.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.primaryMuscle.toLowerCase().includes(q)
    );
  }, [allExercises, exQuery]);

  if (!active.isActive && !summarySession) {
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-4">
          <Barbell className="mx-auto h-10 w-10 text-muted-foreground" />
          <div>
            <h1 className="text-lg font-extrabold">No Active Session</h1>
            <p className="text-xs text-muted-foreground mt-1">
              Start an empty workout or pick a programmed split from the Training hub.
            </p>
          </div>
          <div className="flex justify-center gap-2">
            <Button variant="outline" onClick={() => router.push("/train")}>
              Browse Routines
            </Button>
            <Button
              onClick={() =>
                active.startWorkout({
                  title: "Quick Training Session",
                  exercises: [],
                })
              }
            >
              Start Empty Session
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const elapsedSec = active.startedAtMs
    ? Math.max(0, Math.floor((now - active.startedAtMs) / 1000))
    : 0;
  const restRemainingSec = active.restEndsAtMs
    ? Math.max(0, Math.ceil((active.restEndsAtMs - now) / 1000))
    : 0;

  let liveVolumeKg = 0;
  let completedSetsCount = 0;
  for (const ex of active.exercises) {
    for (const s of ex.sets) {
      if (s.completed && s.setType !== "warmup") {
        liveVolumeKg += s.weightKg * s.reps;
        completedSetsCount += 1;
      }
    }
  }

  const plateBreakdown = calculatePlateBreakdown(plateWeight, weightUnit);

  const handleFinishSession = () => {
    const exercisesWithCompleted = active.exercises
      .map((ex) => ({
        exerciseId: ex.exerciseId,
        name: ex.name,
        primaryMuscle: ex.primaryMuscle,
        sets: ex.sets
          .filter((s) => s.completed)
          .map((s, idx) => ({
            setNumber: idx + 1,
            setType: s.setType,
            weightKg: s.weightKg,
            reps: s.reps,
            rpe: s.rpe,
          })),
      }))
      .filter((ex) => ex.sets.length > 0);

    if (exercisesWithCompleted.length === 0) {
      toast.error("Check off at least one completed set before finishing.");
      return;
    }

    const saved = completeWorkoutSession({
      routineId: active.routineId,
      title: active.title.trim() || "Training Session",
      durationSec: Math.max(60, elapsedSec),
      notes: active.notes,
      exercises: exercisesWithCompleted,
    });

    active.discardWorkout();
    setSummarySession(saved);
    toast.success("Session logged to your training history.");
  };

  return (
    <div className="space-y-5">
      {/* Sticky Telemetry Header */}
      <div className="sticky top-13.5 md:top-0 z-20 -mx-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-md md:mx-0 md:rounded-xl md:border">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            value={active.title}
            onChange={(e) => active.setTitle(e.target.value)}
            aria-label="Workout session title"
            className="min-w-0 flex-1 bg-transparent text-base font-extrabold tracking-tight text-foreground focus:outline-none"
          />
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPlateOpen(true)}
            >
              <Calculator weight="bold" className="h-3.5 w-3.5" />
              Plates
            </Button>
            <Button size="sm" onClick={handleFinishSession}>
              <CheckCircle weight="fill" className="h-3.5 w-3.5" />
              Finish
            </Button>
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-lg border border-border bg-card px-3 py-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Elapsed
            </span>
            <span className="num text-sm font-extrabold text-foreground">
              {formatDuration(elapsedSec)}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Volume
            </span>
            <span className="num text-sm font-extrabold text-foreground">
              {displayWeight(liveVolumeKg, weightUnit).toLocaleString()}{" "}
              {weightUnit}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Completed
            </span>
            <span className="num text-sm font-extrabold text-foreground">
              {completedSetsCount} sets
            </span>
          </div>
        </div>

        {/* Live Rest Countdown Dock */}
        {restRemainingSec > 0 ? (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary-soft px-3 py-2">
            <div className="flex items-center gap-2">
              <Timer weight="fill" className="h-4 w-4 text-primary" />
              <span className="num text-xs font-extrabold text-primary">
                REST {formatDuration(restRemainingSec)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => active.adjustRestTimer(-15)}
                className="num rounded bg-card px-2 py-0.5 text-[11px] font-bold text-foreground border border-border cursor-pointer"
              >
                -15s
              </button>
              <button
                type="button"
                onClick={() => active.adjustRestTimer(15)}
                className="num rounded bg-card px-2 py-0.5 text-[11px] font-bold text-foreground border border-border cursor-pointer"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={() => active.skipRestTimer()}
                className="rounded bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Exercise Cards */}
      {active.exercises.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm font-bold">Add your first movement</p>
            <p className="text-xs text-muted-foreground">
              Every set auto-saves locally so refreshing or losing gym signal never drops data.
            </p>
            <Button onClick={() => setAddExOpen(true)}>
              <Plus weight="bold" className="h-4 w-4" />
              Add Movement
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {active.exercises.map((ex, exIndex) => (
            <Card key={ex.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="num text-xs font-extrabold text-primary">
                        0{exIndex + 1}
                      </span>
                      <CardTitle>{ex.name}</CardTitle>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {ex.primaryMuscle} · {ex.equipment} · Auto-rest{" "}
                      <span className="num font-semibold">{ex.restTargetSec}s</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => active.startRestTimer(ex.restTargetSec)}
                      title="Trigger rest timer"
                      className="rounded-lg border border-border px-2 py-1 text-[11px] font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <Timer className="inline h-3.5 w-3.5 mr-0.5" />
                      {ex.restTargetSec}s
                    </button>
                    <button
                      type="button"
                      onClick={() => active.removeExercise(ex.id)}
                      aria-label={`Remove ${ex.name}`}
                      className="rounded-lg p-1.5 text-muted-foreground hover:text-status-recover cursor-pointer"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-2">
                {/* Column Headers */}
                <div className="grid grid-cols-[36px_1fr_76px_68px_52px_36px] items-center gap-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  <span>Set</span>
                  <span>Previous</span>
                  <span className="text-center">{weightUnit}</span>
                  <span className="text-center">Reps</span>
                  <span className="text-center">RPE</span>
                  <span className="text-center">Done</span>
                </div>

                {ex.sets.map((s) => {
                  const shownWeight = displayWeight(s.weightKg, weightUnit);
                  const typeMeta = SET_TYPE_SHORT[s.setType];
                  const est1Rm = estimateOneRepMax(s.weightKg, s.reps);

                  return (
                    <div
                      key={s.id}
                      className={cn(
                        "grid grid-cols-[36px_1fr_76px_68px_52px_36px] items-center gap-1.5 rounded-lg border px-1.5 py-1.5 transition-colors",
                        s.completed
                          ? "border-status-optimal/35 bg-status-optimal/8"
                          : "border-border bg-background"
                      )}
                    >
                      {/* Set Number / Type Cycle */}
                      <button
                        type="button"
                        title="Tap to cycle Working / Warmup / Drop / Failure"
                        onClick={() => {
                          const idx = SET_TYPE_CYCLE.indexOf(s.setType);
                          const nextType =
                            SET_TYPE_CYCLE[(idx + 1) % SET_TYPE_CYCLE.length];
                          active.updateSet(ex.id, s.id, { setType: nextType });
                        }}
                        className={cn(
                          "num h-7 w-8 rounded-md text-xs font-extrabold cursor-pointer",
                          typeMeta.style
                        )}
                      >
                        {s.setType === "working" ? s.setNumber : typeMeta.label}
                      </button>

                      {/* Ghost Previous Performance + Live 1RM */}
                      <div className="min-w-0 px-1">
                        <span className="num block truncate text-[11px] font-semibold text-muted-foreground">
                          {s.previousHint ?? "—"}
                        </span>
                        {est1Rm > 0 && s.setType !== "warmup" ? (
                          <span className="num block text-[10px] text-muted-foreground/80">
                            1RM {displayWeight(est1Rm, weightUnit)}
                          </span>
                        ) : null}
                      </div>

                      {/* Weight Input */}
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        aria-label={`Set ${s.setNumber} weight`}
                        value={shownWeight}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          active.updateSet(ex.id, s.id, {
                            weightKg: Number.isNaN(val)
                              ? 0
                              : toCanonicalKg(val, weightUnit),
                          });
                        }}
                        className="num h-8 w-full rounded-md border border-border bg-card text-center text-xs font-bold text-foreground focus:border-primary focus:outline-none"
                      />

                      {/* Reps Input */}
                      <input
                        type="number"
                        inputMode="numeric"
                        aria-label={`Set ${s.setNumber} reps`}
                        value={s.reps}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          active.updateSet(ex.id, s.id, {
                            reps: Number.isNaN(val) ? 0 : Math.max(0, val),
                          });
                        }}
                        className="num h-8 w-full rounded-md border border-border bg-card text-center text-xs font-bold text-foreground focus:border-primary focus:outline-none"
                      />

                      {/* RPE Input */}
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        min="5"
                        max="10"
                        aria-label={`Set ${s.setNumber} RPE`}
                        value={s.rpe ?? ""}
                        placeholder="8"
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          active.updateSet(ex.id, s.id, {
                            rpe: Number.isNaN(val)
                              ? null
                              : Math.min(10, Math.max(5, val)),
                          });
                        }}
                        className="num h-8 w-full rounded-md border border-border bg-card text-center text-xs font-semibold text-muted-foreground focus:border-primary focus:text-foreground focus:outline-none"
                      />

                      {/* Checkmark Complete Button */}
                      <button
                        type="button"
                        aria-label={`Complete set ${s.setNumber}`}
                        onClick={() => active.toggleSetComplete(ex.id, s.id)}
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer",
                          s.completed
                            ? "border-status-optimal bg-status-optimal text-white"
                            : "border-border bg-card text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Check weight="bold" className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between pt-1.5">
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => active.addSet(ex.id)}
                  >
                    <Plus weight="bold" className="h-3 w-3" />
                    Add Set
                  </Button>
                  {ex.sets.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        active.removeSet(ex.id, ex.sets[ex.sets.length - 1].id)
                      }
                      className="text-[11px] font-semibold text-muted-foreground hover:text-status-recover cursor-pointer"
                    >
                      Remove Last Set
                    </button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Session Controls Footer */}
      <div className="space-y-3">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setAddExOpen(true)}
        >
          <Plus weight="bold" className="h-4 w-4" />
          Add Exercise to Session
        </Button>

        <Input
          value={active.notes}
          onChange={(e) => active.setNotes(e.target.value)}
          placeholder="Session notes (gym cues, energy, bar speed)..."
        />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              active.discardWorkout();
              toast.info("Active workout discarded.");
              router.push("/train");
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-status-recover cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Discard Session
          </button>
        </div>
      </div>

      {/* ADD EXERCISE SHEET */}
      <DrawerSheet
        open={addExOpen}
        onOpenChange={setAddExOpen}
        title="Add Movement"
        description="Select any exercise from your catalog to append to this workout."
      >
        <div className="space-y-3">
          <div className="relative">
            <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={exQuery}
              onChange={(e) => setExQuery(e.target.value)}
              placeholder="Search exercise..."
              className="pl-9"
            />
          </div>
          <div className="max-h-80 space-y-1.5 overflow-y-auto">
            {filteredCatalog.map((ex) => {
              let previousHint: string | undefined;
              for (const session of workoutHistory) {
                const found = session.exercises.find((e) => e.name === ex.name);
                if (found && found.sets.length > 0) {
                  const last = found.sets[found.sets.length - 1];
                  previousHint = `${displayWeight(last.weightKg, weightUnit)}${weightUnit} × ${last.reps}`;
                  break;
                }
              }

              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    active.addExercise({
                      exerciseId: ex.id,
                      name: ex.name,
                      primaryMuscle: ex.primaryMuscle,
                      equipment: ex.equipment,
                      previousHint,
                    });
                    setAddExOpen(false);
                    toast.success(`${ex.name} added.`);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 text-left hover:border-primary transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      {ex.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {ex.primaryMuscle} · {ex.equipment}
                    </p>
                  </div>
                  <Plus weight="bold" className="h-4 w-4 text-primary" />
                </button>
              );
            })}
          </div>
        </div>
      </DrawerSheet>

      {/* OLYMPIC PLATE CALCULATOR SHEET */}
      <DrawerSheet
        open={plateOpen}
        onOpenChange={setPlateOpen}
        title="Olympic Barbell Plate Calculator"
        description={`Standard ${plateBreakdown.barWeight} ${weightUnit} Olympic bar loaded symmetrically per side.`}
      >
        <div className="space-y-4">
          <NumberStepper
            label={`Target Total Bar Weight (${weightUnit})`}
            value={plateWeight}
            onChange={setPlateWeight}
            step={weightUnit === "kg" ? 2.5 : 5}
            min={plateBreakdown.barWeight}
            max={500}
            unit={weightUnit}
          />

          {/* Visual Barbell Sleeve */}
          <div className="flex items-center justify-center gap-1 rounded-xl border border-border bg-background px-4 py-6 overflow-x-auto">
            <div className="h-3 w-12 rounded-l bg-muted-foreground/50" />
            <div className="h-7 w-2.5 rounded-xs bg-foreground" />
            {plateBreakdown.platesPerSide.length === 0 ? (
              <span className="text-xs font-semibold text-muted-foreground px-3">
                Empty Bar ({plateBreakdown.barWeight} {weightUnit})
              </span>
            ) : (
              plateBreakdown.platesPerSide.flatMap((p) =>
                Array.from({ length: p.countPerSide }, (_, idx) => (
                  <div
                    key={`${p.plate}-${idx}`}
                    className="num flex items-center justify-center rounded-sm bg-primary text-primary-foreground text-[10px] font-extrabold px-1.5"
                    style={{
                      height: `${Math.min(72, Math.max(34, p.plate * (weightUnit === "kg" ? 2.6 : 1.5)))}px`,
                    }}
                  >
                    {p.plate}
                  </div>
                ))
              )
            )}
            <div className="h-3.5 w-8 rounded-r bg-muted-foreground/50" />
          </div>

          <div className="rounded-xl border border-border bg-background p-3.5 space-y-2">
            <p className="text-xs font-bold">Load Per Side:</p>
            {plateBreakdown.platesPerSide.length === 0 ? (
              <p className="text-xs text-muted-foreground">No plates required.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {plateBreakdown.platesPerSide.map((p) => (
                  <Badge key={p.plate} variant="primary" className="num text-xs">
                    {p.countPerSide} × {p.plate} {weightUnit}
                  </Badge>
                ))}
              </div>
            )}
            {plateBreakdown.remainder > 0 ? (
              <p className="text-[11px] text-status-moderate font-semibold">
                Closest loadable weight: {plateBreakdown.achievedWeight}{" "}
                {weightUnit} (micro-plates needed for +{plateBreakdown.remainder}{" "}
                {weightUnit})
              </p>
            ) : null}
          </div>
        </div>
      </DrawerSheet>

      {/* POST-WORKOUT SUMMARY SHEET */}
      <DrawerSheet
        open={Boolean(summarySession)}
        onOpenChange={(open) => {
          if (!open) {
            setSummarySession(null);
            router.push("/train");
          }
        }}
        title="Session Complete"
        description="Progressive overload metrics saved to your training log."
      >
        {summarySession ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-background p-3.5">
              <div>
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                  Duration
                </span>
                <span className="num text-sm font-extrabold">
                  {formatDuration(summarySession.durationSec)}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                  Volume
                </span>
                <span className="num text-sm font-extrabold">
                  {displayWeight(summarySession.totalVolumeKg, weightUnit).toLocaleString()}{" "}
                  {weightUnit}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                  New PRs
                </span>
                <span className="num text-sm font-extrabold text-status-optimal flex items-center gap-1">
                  <Trophy weight="fill" className="h-4 w-4" />
                  {summarySession.prCount}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              {summarySession.exercises.map((ex, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                >
                  <span className="font-bold">{ex.name}</span>
                  <span className="num text-muted-foreground">
                    {ex.sets.length} sets
                  </span>
                </div>
              ))}
            </div>

            <Button
              className="w-full"
              onClick={() => {
                setSummarySession(null);
                router.push("/dashboard");
              }}
            >
              Done · View Today Summary
            </Button>
          </div>
        ) : null}
      </DrawerSheet>
    </div>
  );
}
