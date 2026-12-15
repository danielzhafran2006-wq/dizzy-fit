"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Barbell,
  Clock,
  Lightning,
  MagnifyingGlass,
  Play,
  Plus,
  Trash,
  Trophy,
} from "@phosphor-icons/react";
import {
  EQUIPMENT_TYPES,
  MUSCLE_GROUPS,
  SYSTEM_EXERCISES,
  type CatalogExercise,
} from "@/features/workout/exercise-catalog";
import {
  useFitnessStore,
  type RoutineTemplate,
  type RoutineTemplateExercise,
} from "@/features/platform/fitness-store";
import {
  useActiveWorkoutStore,
  type ActiveWorkoutExercise,
} from "@/features/workout/use-active-workout";
import { usePreferencesStore } from "@/features/platform/use-preferences";
import { displayWeight, toCanonicalKg } from "@/lib/math/fitness";
import { formatDuration } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DrawerSheet } from "@/components/ui/drawer-sheet";
import { NumberStepper } from "@/components/ui/number-stepper";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export default function TrainPage() {
  const router = useRouter();
  const weightUnit = usePreferencesStore((s) => s.weightUnit);

  const routines = useFitnessStore((s) => s.routines);
  const customExercises = useFitnessStore((s) => s.customExercises);
  const workoutHistory = useFitnessStore((s) => s.workoutHistory);
  const addRoutine = useFitnessStore((s) => s.addRoutine);
  const deleteRoutine = useFitnessStore((s) => s.deleteRoutine);
  const addCustomExercise = useFitnessStore((s) => s.addCustomExercise);
  const deleteWorkoutSession = useFitnessStore((s) => s.deleteWorkoutSession);

  const isActive = useActiveWorkoutStore((s) => s.isActive);
  const startWorkout = useActiveWorkoutStore((s) => s.startWorkout);

  const [tab, setTab] = React.useState<"routines" | "library" | "history">(
    "routines"
  );
  const [search, setSearch] = React.useState("");
  const [muscleFilter, setMuscleFilter] = React.useState<string>("All");
  const [equipmentFilter, setEquipmentFilter] = React.useState<string>("All");

  // New Routine Sheet
  const [routineOpen, setRoutineOpen] = React.useState(false);
  const [newRoutineTitle, setNewRoutineTitle] = React.useState("");
  const [newRoutineSplit, setNewRoutineSplit] = React.useState("Upper / Lower");
  const [selectedExercises, setSelectedExercises] = React.useState<
    RoutineTemplateExercise[]
  >([]);

  // Custom Exercise Sheet
  const [customExOpen, setCustomExOpen] = React.useState(false);
  const [customExName, setCustomExName] = React.useState("");
  const [customExMuscle, setCustomExMuscle] =
    React.useState<CatalogExercise["primaryMuscle"]>("Chest");
  const [customExEquipment, setCustomExEquipment] =
    React.useState<CatalogExercise["equipment"]>("Dumbbell");
  const [customExInstructions, setCustomExInstructions] = React.useState("");

  // Inspect Exercise Detail Sheet
  const [inspectedEx, setInspectedEx] = React.useState<CatalogExercise | null>(
    null
  );

  const allExercises = React.useMemo(
    () => [...customExercises, ...SYSTEM_EXERCISES],
    [customExercises]
  );

  const filteredExercises = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return allExercises.filter((ex) => {
      if (muscleFilter !== "All" && ex.primaryMuscle !== muscleFilter) {
        return false;
      }
      if (equipmentFilter !== "All" && ex.equipment !== equipmentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.primaryMuscle.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [allExercises, search, muscleFilter, equipmentFilter]);

  const findLastPerformanceHint = React.useCallback(
    (exerciseName: string): { hint?: string; lastWeightKg: number; lastReps: number } => {
      for (const session of workoutHistory) {
        const match = session.exercises.find((e) => e.name === exerciseName);
        if (match && match.sets.length > 0) {
          const topSet = match.sets[match.sets.length - 1];
          const shown = displayWeight(topSet.weightKg, weightUnit);
          return {
            hint: `${shown}${weightUnit} × ${topSet.reps}`,
            lastWeightKg: topSet.weightKg,
            lastReps: topSet.reps,
          };
        }
      }
      return { lastWeightKg: 40, lastReps: 8 };
    },
    [workoutHistory, weightUnit]
  );

  const handleLaunchRoutine = (routine: RoutineTemplate) => {
    const hydratedExercises: ActiveWorkoutExercise[] = routine.exercises.map(
      (rex) => {
        const prev = findLastPerformanceHint(rex.name);
        const parsedReps = parseInt(rex.targetReps.split("-")[0] || "8", 10) || 8;
        const defaultWeight =
          rex.equipment === "Bodyweight" ? 0 : prev.lastWeightKg;
        return {
          id: uid(),
          exerciseId: rex.exerciseId,
          name: rex.name,
          primaryMuscle: rex.primaryMuscle,
          equipment: rex.equipment,
          restTargetSec: rex.restSec,
          sets: Array.from({ length: rex.targetSets }, (_, i) => ({
            id: uid(),
            setNumber: i + 1,
            setType: "working" as const,
            weightKg: defaultWeight,
            reps: prev.hint ? prev.lastReps : parsedReps,
            rpe: 8,
            completed: false,
            previousHint: prev.hint,
          })),
        };
      }
    );

    startWorkout({
      title: routine.title,
      routineId: routine.id,
      exercises: hydratedExercises,
    });
    router.push("/train/active");
  };

  const handleLaunchEmpty = () => {
    startWorkout({
      title: `${format(new Date(), "EEEE")} Training`,
      exercises: [],
    });
    router.push("/train/active");
  };

  const handleCreateRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoutineTitle.trim()) {
      toast.error("Give your routine a title.");
      return;
    }
    if (selectedExercises.length === 0) {
      toast.error("Add at least one exercise to the routine.");
      return;
    }
    addRoutine({
      title: newRoutineTitle.trim(),
      splitTag: newRoutineSplit,
      exercises: selectedExercises,
    });
    setNewRoutineTitle("");
    setSelectedExercises([]);
    setRoutineOpen(false);
    toast.success("Routine saved.");
  };

  const handleCreateCustomExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customExName.trim()) return;
    addCustomExercise({
      name: customExName.trim(),
      primaryMuscle: customExMuscle,
      secondaryMuscles: [],
      equipment: customExEquipment,
      category: customExMuscle === "Cardio" ? "cardio" : "strength",
      instructions:
        customExInstructions.trim() ||
        "Custom user movement. Maintain controlled tempo and full range of motion.",
    });
    setCustomExName("");
    setCustomExInstructions("");
    setCustomExOpen(false);
    toast.success("Custom exercise added to library.");
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Start */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Pillar 01 · Strength & Conditioning
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl mt-0.5">
            Training & Routines
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setRoutineOpen(true)}>
            <Plus weight="bold" className="h-4 w-4" />
            New Routine
          </Button>
          {isActive ? (
            <Button onClick={() => router.push("/train/active")}>
              <Play weight="fill" className="h-4 w-4" />
              Resume Live Workout
            </Button>
          ) : (
            <Button onClick={handleLaunchEmpty}>
              <Lightning weight="fill" className="h-4 w-4" />
              Start Empty Workout
            </Button>
          )}
        </div>
      </div>

      {/* Segmented Navigation */}
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1">
        {(
          [
            { id: "routines", label: `Routines (${routines.length})` },
            { id: "library", label: `Exercises (${allExercises.length})` },
            { id: "history", label: `History (${workoutHistory.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
              tab === item.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ROUTINES */}
      {tab === "routines" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {routines.map((routine) => {
            const totalSets = routine.exercises.reduce(
              (acc, e) => acc + e.targetSets,
              0
            );
            return (
              <Card key={routine.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="primary" className="mb-1.5">
                        {routine.splitTag}
                      </Badge>
                      <CardTitle>{routine.title}</CardTitle>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        deleteRoutine(routine.id);
                        toast.success("Routine removed.");
                      }}
                      aria-label={`Delete ${routine.title}`}
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-status-recover transition-colors cursor-pointer"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                  {routine.notes ? (
                    <CardDescription>{routine.notes}</CardDescription>
                  ) : null}
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-1.5 rounded-lg border border-border bg-background p-3">
                    {routine.exercises.slice(0, 5).map((ex, i) => (
                      <div
                        key={`${routine.id}-${ex.exerciseId}-${i}`}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="truncate font-medium text-foreground">
                          {ex.name}
                        </span>
                        <span className="num shrink-0 text-muted-foreground font-semibold ml-2">
                          {ex.targetSets} × {ex.targetReps}
                        </span>
                      </div>
                    ))}
                    {routine.exercises.length > 5 ? (
                      <p className="text-[11px] font-semibold text-muted-foreground pt-1">
                        +{routine.exercises.length - 5} more movements
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="num text-xs font-semibold text-muted-foreground">
                      {routine.exercises.length} exercises · {totalSets} sets
                    </span>
                    <Button size="sm" onClick={() => handleLaunchRoutine(routine)}>
                      <Play weight="fill" className="h-3.5 w-3.5" />
                      Start Session
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* TAB 2: EXERCISE LIBRARY */}
      {tab === "library" ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search movement, muscle, or equipment..."
                className="pl-9"
              />
            </div>
            <Button variant="outline" onClick={() => setCustomExOpen(true)}>
              <Plus weight="bold" className="h-4 w-4" />
              Custom Movement
            </Button>
          </div>

          {/* Muscle Filter Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {MUSCLE_GROUPS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMuscleFilter(m)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  muscleFilter === m
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Equipment Filter Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {EQUIPMENT_TYPES.map((eq) => (
              <button
                key={eq}
                type="button"
                onClick={() => setEquipmentFilter(eq)}
                className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  equipmentFilter === eq
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {eq}
              </button>
            ))}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {filteredExercises.map((ex) => {
              const last = findLastPerformanceHint(ex.name);
              return (
                <div
                  key={ex.id}
                  onClick={() => setInspectedEx(ex)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setInspectedEx(ex);
                  }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5 hover:border-border-strong transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-bold text-foreground">
                        {ex.name}
                      </p>
                      {ex.isCustom ? (
                        <Badge variant="primary">Custom</Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {ex.primaryMuscle} · {ex.equipment}
                    </p>
                  </div>
                  {last.hint ? (
                    <span className="num shrink-0 rounded-md bg-muted px-2 py-1 text-[11px] font-bold text-foreground">
                      Last {last.hint}
                    </span>
                  ) : (
                    <Barbell className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* TAB 3: WORKOUT HISTORY */}
      {tab === "history" ? (
        <div className="space-y-3.5">
          {workoutHistory.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center space-y-3">
                <p className="text-sm font-bold">No completed sessions yet</p>
                <p className="text-xs text-muted-foreground">
                  Launch a starter routine or empty workout to log your first sets and unlock 1RM analytics.
                </p>
                <Button size="sm" onClick={() => setTab("routines")}>
                  Browse Routines
                </Button>
              </CardContent>
            </Card>
          ) : (
            workoutHistory.map((session) => (
              <Card key={session.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="num text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {format(new Date(session.completedAt), "EEE, dd MMM yyyy · HH:mm")}
                      </p>
                      <CardTitle className="mt-0.5">{session.title}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      {session.prCount > 0 ? (
                        <Badge variant="optimal">
                          <Trophy weight="fill" className="h-3 w-3" />
                          {session.prCount} PR{session.prCount > 1 ? "s" : ""}
                        </Badge>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          deleteWorkoutSession(session.id);
                          toast.success("Session deleted.");
                        }}
                        aria-label="Delete workout session"
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-status-recover transition-colors cursor-pointer"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-background p-2.5">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                        Duration
                      </span>
                      <span className="num text-xs font-bold flex items-center gap-1 mt-0.5">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        {formatDuration(session.durationSec)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                        Volume
                      </span>
                      <span className="num text-xs font-bold block mt-0.5">
                        {displayWeight(session.totalVolumeKg, weightUnit).toLocaleString()}{" "}
                        {weightUnit}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                        Working Sets
                      </span>
                      <span className="num text-xs font-bold block mt-0.5">
                        {session.totalSets} sets
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {session.exercises.map((ex, idx) => {
                      const bestSet = ex.sets.reduce(
                        (best, cur) =>
                          cur.estimated1RmKg > best.estimated1RmKg ? cur : best,
                        ex.sets[0]
                      );
                      return (
                        <div
                          key={`${session.id}-${idx}`}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-foreground">
                            {ex.sets.length} × {ex.name}
                          </span>
                          {bestSet ? (
                            <span className="num text-muted-foreground">
                              Top: {displayWeight(bestSet.weightKg, weightUnit)}{" "}
                              {weightUnit} × {bestSet.reps}
                              {bestSet.isPr ? " ★" : ""}
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ) : null}

      {/* CREATE ROUTINE BOTTOM SHEET */}
      <DrawerSheet
        open={routineOpen}
        onOpenChange={setRoutineOpen}
        title="Build Custom Routine"
        description="Assemble reusable training templates with programmed sets and rest timers."
      >
        <form onSubmit={handleCreateRoutine} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Routine Title</label>
              <Input
                placeholder="e.g. Upper Hypertrophy B"
                value={newRoutineTitle}
                onChange={(e) => setNewRoutineTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Split Tag</label>
              <Input
                placeholder="PPL / Upper-Lower / Full Body"
                value={newRoutineSplit}
                onChange={(e) => setNewRoutineSplit(e.target.value)}
              />
            </div>
          </div>

          {selectedExercises.length > 0 ? (
            <div className="space-y-2 rounded-xl border border-border bg-background p-3">
              <p className="text-xs font-bold">
                Selected Movements ({selectedExercises.length})
              </p>
              {selectedExercises.map((item, idx) => (
                <div
                  key={`${item.exerciseId}-${idx}`}
                  className="flex items-center justify-between gap-2 border-t border-border pt-2 first:border-t-0 first:pt-0"
                >
                  <span className="text-xs font-semibold truncate flex-1">
                    {idx + 1}. {item.name}
                  </span>
                  <NumberStepper
                    compact
                    value={item.targetSets}
                    min={1}
                    max={10}
                    unit="sets"
                    onChange={(val) =>
                      setSelectedExercises((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, targetSets: val } : p
                        )
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExercises((prev) =>
                        prev.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-muted-foreground hover:text-status-recover p-1 cursor-pointer"
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground">
              Tap movements below to add:
            </p>
            <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-border p-2">
              {allExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() =>
                    setSelectedExercises((prev) => [
                      ...prev,
                      {
                        exerciseId: ex.id,
                        name: ex.name,
                        primaryMuscle: ex.primaryMuscle,
                        equipment: ex.equipment,
                        targetSets: 3,
                        targetReps: "8-10",
                        restSec: 90,
                      },
                    ])
                  }
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-muted transition-colors cursor-pointer"
                >
                  <div>
                    <span className="font-bold text-foreground block">
                      {ex.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {ex.primaryMuscle} · {ex.equipment}
                    </span>
                  </div>
                  <Plus weight="bold" className="h-3.5 w-3.5 text-primary" />
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full">
            Save Routine Template
          </Button>
        </form>
      </DrawerSheet>

      {/* CUSTOM EXERCISE BOTTOM SHEET */}
      <DrawerSheet
        open={customExOpen}
        onOpenChange={setCustomExOpen}
        title="Add Custom Movement"
        description="Create bespoke gym machines or variations synced to your library."
      >
        <form onSubmit={handleCreateCustomExercise} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Movement Name</label>
            <Input
              placeholder="e.g. Prime Plate-Loaded Row"
              value={customExName}
              onChange={(e) => setCustomExName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Primary Muscle</label>
              <select
                value={customExMuscle}
                onChange={(e) =>
                  setCustomExMuscle(
                    e.target.value as CatalogExercise["primaryMuscle"]
                  )
                }
                className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              >
                {MUSCLE_GROUPS.filter((m) => m !== "All").map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Equipment</label>
              <select
                value={customExEquipment}
                onChange={(e) =>
                  setCustomExEquipment(
                    e.target.value as CatalogExercise["equipment"]
                  )
                }
                className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              >
                {EQUIPMENT_TYPES.filter((e) => e !== "All").map((eq) => (
                  <option key={eq} value={eq}>
                    {eq}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Execution Cues</label>
            <Input
              placeholder="Optional form cues..."
              value={customExInstructions}
              onChange={(e) => setCustomExInstructions(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full">
            Add to Exercise Library
          </Button>
        </form>
      </DrawerSheet>

      {/* EXERCISE DETAIL SHEET */}
      <DrawerSheet
        open={Boolean(inspectedEx)}
        onOpenChange={(open) => {
          if (!open) setInspectedEx(null);
        }}
        title={inspectedEx?.name ?? "Movement"}
        description={
          inspectedEx
            ? `${inspectedEx.primaryMuscle} · ${inspectedEx.equipment}`
            : ""
        }
      >
        {inspectedEx ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-background p-3.5 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Coaching & Execution Cue
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {inspectedEx.instructions}
              </p>
            </div>
            {inspectedEx.secondaryMuscles.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-muted-foreground mr-1">
                  Synergists:
                </span>
                {inspectedEx.secondaryMuscles.map((sm) => (
                  <Badge key={sm} variant="neutral">
                    {sm}
                  </Badge>
                ))}
              </div>
            ) : null}
            <Button
              className="w-full"
              onClick={() => {
                const prev = findLastPerformanceHint(inspectedEx.name);
                if (!isActive) {
                  startWorkout({
                    title: `${inspectedEx.primaryMuscle} Session`,
                    exercises: [
                      {
                        id: uid(),
                        exerciseId: inspectedEx.id,
                        name: inspectedEx.name,
                        primaryMuscle: inspectedEx.primaryMuscle,
                        equipment: inspectedEx.equipment,
                        restTargetSec: 90,
                        sets: [1, 2, 3].map((num) => ({
                          id: uid(),
                          setNumber: num,
                          setType: "working",
                          weightKg:
                            inspectedEx.equipment === "Bodyweight"
                              ? 0
                              : toCanonicalKg(
                                  displayWeight(prev.lastWeightKg, weightUnit),
                                  weightUnit
                                ),
                          reps: prev.lastReps,
                          rpe: 8,
                          completed: false,
                          previousHint: prev.hint,
                        })),
                      },
                    ],
                  });
                } else {
                  useActiveWorkoutStore.getState().addExercise({
                    exerciseId: inspectedEx.id,
                    name: inspectedEx.name,
                    primaryMuscle: inspectedEx.primaryMuscle,
                    equipment: inspectedEx.equipment,
                    previousHint: prev.hint,
                  });
                }
                setInspectedEx(null);
                router.push("/train/active");
              }}
            >
              <Play weight="fill" className="h-4 w-4" />
              {isActive ? "Add to Active Workout" : "Start Workout With Movement"}
            </Button>
          </div>
        ) : null}
      </DrawerSheet>
    </div>
  );
}
