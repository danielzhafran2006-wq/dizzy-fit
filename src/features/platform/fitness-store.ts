"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { subDays, format } from "date-fns";
import {
  calculateReadinessScore,
  estimateOneRepMax,
} from "@/lib/math/fitness";
import type { CatalogExercise } from "@/features/workout/exercise-catalog";
import type { FoodCatalogItem } from "@/features/nutrition/food-catalog";
import type { SetType } from "@/features/workout/use-active-workout";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export type MealSlot = "breakfast" | "lunch" | "dinner" | "snacks";

export interface RoutineTemplateExercise {
  exerciseId: string;
  name: string;
  primaryMuscle: string;
  equipment: string;
  targetSets: number;
  targetReps: string;
  restSec: number;
}

export interface RoutineTemplate {
  id: string;
  title: string;
  splitTag: string;
  notes?: string;
  exercises: RoutineTemplateExercise[];
}

export interface CompletedWorkoutSet {
  setNumber: number;
  setType: SetType;
  weightKg: number;
  reps: number;
  rpe: number | null;
  estimated1RmKg: number;
  isPr: boolean;
}

export interface CompletedWorkoutExercise {
  exerciseId: string;
  name: string;
  primaryMuscle: string;
  sets: CompletedWorkoutSet[];
}

export interface CompletedWorkoutSession {
  id: string;
  routineId?: string | null;
  title: string;
  completedAt: string; // ISO
  durationSec: number;
  totalVolumeKg: number;
  totalSets: number;
  prCount: number;
  notes?: string;
  exercises: CompletedWorkoutExercise[];
}

export interface FoodLogEntry {
  id: string;
  loggedDate: string; // YYYY-MM-DD
  mealSlot: MealSlot;
  foodName: string;
  brand?: string;
  grams: number;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  entrySource: "manual" | "database" | "barcode" | "recipe" | "ai_photo";
  photoUrl?: string;
}

export interface HydrationEntry {
  id: string;
  loggedDate: string;
  amountMl: number;
  createdAt: string;
}

export interface BodyMetricEntry {
  loggedDate: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct?: number | null;
  waistCm?: number | null;
  chestCm?: number | null;
  armCm?: number | null;
  thighCm?: number | null;
  notes?: string;
}

export interface ProgressPhotoEntry {
  id: string;
  loggedDate: string;
  poseTag: "front" | "side" | "back";
  dataUrl: string; // Client-compressed dataURL or Supabase signed URL
  storagePath?: string;
  weightKg?: number | null;
  notes?: string;
}

export interface RecoveryCheckinEntry {
  loggedDate: string; // YYYY-MM-DD
  sleepHours: number;
  sleepQuality: number; // 1..5
  energyLevel: number; // 1..5
  sorenessLevel: number; // 1..5
  stressLevel: number; // 1..5
  stepsCount: number;
  soreMuscles: string[];
  completedHabits: string[];
  readinessScore: number;
  notes?: string;
}

function isoDaysAgo(days: number): string {
  return format(subDays(new Date(), days), "yyyy-MM-dd");
}

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 11);
}

const STARTER_ROUTINES: RoutineTemplate[] = [
  {
    id: "routine-upper-a",
    title: "Upper Power & Density A",
    splitTag: "Upper / Lower",
    notes: "Heavy horizontal press + vertical pull + lateral delt finisher.",
    exercises: [
      {
        exerciseId: "ex-bench",
        name: "Barbell Bench Press",
        primaryMuscle: "Chest",
        equipment: "Barbell",
        targetSets: 4,
        targetReps: "5-7",
        restSec: 150,
      },
      {
        exerciseId: "ex-cs-row",
        name: "Chest-Supported Row",
        primaryMuscle: "Back",
        equipment: "Machine",
        targetSets: 3,
        targetReps: "8-10",
        restSec: 120,
      },
      {
        exerciseId: "ex-incline-db",
        name: "Incline Dumbbell Press",
        primaryMuscle: "Chest",
        equipment: "Dumbbell",
        targetSets: 3,
        targetReps: "8-10",
        restSec: 120,
      },
      {
        exerciseId: "ex-lat-pulldown",
        name: "Wide-Grip Lat Pulldown",
        primaryMuscle: "Back",
        equipment: "Cable",
        targetSets: 3,
        targetReps: "10-12",
        restSec: 90,
      },
      {
        exerciseId: "ex-lat-raise",
        name: "Dumbbell Lateral Raise",
        primaryMuscle: "Shoulders",
        equipment: "Dumbbell",
        targetSets: 4,
        targetReps: "12-15",
        restSec: 60,
      },
    ],
  },
  {
    id: "routine-lower-a",
    title: "Lower Strength & Posterior",
    splitTag: "Upper / Lower",
    notes: "Quad compound focus paired with hamstring lengtheners.",
    exercises: [
      {
        exerciseId: "ex-squat",
        name: "Barbell Back Squat",
        primaryMuscle: "Quads",
        equipment: "Barbell",
        targetSets: 4,
        targetReps: "5-6",
        restSec: 180,
      },
      {
        exerciseId: "ex-rdl",
        name: "Barbell Romanian Deadlift (RDL)",
        primaryMuscle: "Hamstrings",
        equipment: "Barbell",
        targetSets: 3,
        targetReps: "8-10",
        restSec: 150,
      },
      {
        exerciseId: "ex-leg-press",
        name: "45-Degree Leg Press",
        primaryMuscle: "Quads",
        equipment: "Machine",
        targetSets: 3,
        targetReps: "10-12",
        restSec: 120,
      },
      {
        exerciseId: "ex-leg-curl",
        name: "Seated Leg Curl",
        primaryMuscle: "Hamstrings",
        equipment: "Machine",
        targetSets: 3,
        targetReps: "10-15",
        restSec: 90,
      },
      {
        exerciseId: "ex-calf-raise",
        name: "Standing Machine Calf Raise",
        primaryMuscle: "Calves",
        equipment: "Machine",
        targetSets: 4,
        targetReps: "12-15",
        restSec: 60,
      },
    ],
  },
  {
    id: "routine-push",
    title: "Push — Chest, Delts & Triceps",
    splitTag: "PPL",
    notes: "Hypertrophy push session with controlled eccentrics.",
    exercises: [
      {
        exerciseId: "ex-incline-db",
        name: "Incline Dumbbell Press",
        primaryMuscle: "Chest",
        equipment: "Dumbbell",
        targetSets: 4,
        targetReps: "8-10",
        restSec: 120,
      },
      {
        exerciseId: "ex-ohp",
        name: "Standing Barbell Overhead Press",
        primaryMuscle: "Shoulders",
        equipment: "Barbell",
        targetSets: 3,
        targetReps: "6-8",
        restSec: 120,
      },
      {
        exerciseId: "ex-cable-fly",
        name: "Seated Cable Chest Fly",
        primaryMuscle: "Chest",
        equipment: "Cable",
        targetSets: 3,
        targetReps: "12-15",
        restSec: 75,
      },
      {
        exerciseId: "ex-pushdown",
        name: "Rope Tricep Pushdown",
        primaryMuscle: "Triceps",
        equipment: "Cable",
        targetSets: 3,
        targetReps: "10-14",
        restSec: 75,
      },
    ],
  },
  {
    id: "routine-pull",
    title: "Pull — Back, Rear Delts & Biceps",
    splitTag: "PPL",
    notes: "Vertical and horizontal back thickness + arm work.",
    exercises: [
      {
        exerciseId: "ex-pullup",
        name: "Pull-Up (Pronated)",
        primaryMuscle: "Back",
        equipment: "Bodyweight",
        targetSets: 4,
        targetReps: "6-10",
        restSec: 120,
      },
      {
        exerciseId: "ex-bb-row",
        name: "Barbell Bent-Over Row",
        primaryMuscle: "Back",
        equipment: "Barbell",
        targetSets: 3,
        targetReps: "8-10",
        restSec: 120,
      },
      {
        exerciseId: "ex-face-pull",
        name: "Rope Face Pull",
        primaryMuscle: "Shoulders",
        equipment: "Cable",
        targetSets: 3,
        targetReps: "12-15",
        restSec: 75,
      },
      {
        exerciseId: "ex-incline-curl",
        name: "Incline Dumbbell Curl",
        primaryMuscle: "Biceps",
        equipment: "Dumbbell",
        targetSets: 3,
        targetReps: "10-12",
        restSec: 75,
      },
    ],
  },
];

function createInitialBaseline() {
  const workouts: CompletedWorkoutSession[] = [
    {
      id: "ws-seed-1",
      routineId: "routine-upper-a",
      title: "Upper Power & Density A",
      completedAt: new Date(Date.now() - 5 * 86400_000).toISOString(),
      durationSec: 3420,
      totalVolumeKg: 6840,
      totalSets: 11,
      prCount: 1,
      exercises: [
        {
          exerciseId: "ex-bench",
          name: "Barbell Bench Press",
          primaryMuscle: "Chest",
          sets: [
            { setNumber: 1, setType: "working", weightKg: 75, reps: 6, rpe: 7.5, estimated1RmKg: 90, isPr: false },
            { setNumber: 2, setType: "working", weightKg: 77.5, reps: 6, rpe: 8, estimated1RmKg: 93, isPr: false },
            { setNumber: 3, setType: "working", weightKg: 80, reps: 5, rpe: 8.5, estimated1RmKg: 93.3, isPr: true },
          ],
        },
        {
          exerciseId: "ex-cs-row",
          name: "Chest-Supported Row",
          primaryMuscle: "Back",
          sets: [
            { setNumber: 1, setType: "working", weightKg: 65, reps: 10, rpe: 8, estimated1RmKg: 86.7, isPr: false },
            { setNumber: 2, setType: "working", weightKg: 65, reps: 10, rpe: 8.5, estimated1RmKg: 86.7, isPr: false },
            { setNumber: 3, setType: "working", weightKg: 65, reps: 9, rpe: 9, estimated1RmKg: 84.5, isPr: false },
          ],
        },
        {
          exerciseId: "ex-lat-raise",
          name: "Dumbbell Lateral Raise",
          primaryMuscle: "Shoulders",
          sets: [
            { setNumber: 1, setType: "working", weightKg: 12, reps: 14, rpe: 8, estimated1RmKg: 17.2, isPr: false },
            { setNumber: 2, setType: "working", weightKg: 12, reps: 14, rpe: 8.5, estimated1RmKg: 17.2, isPr: false },
          ],
        },
      ],
    },
    {
      id: "ws-seed-2",
      routineId: "routine-lower-a",
      title: "Lower Strength & Posterior",
      completedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
      durationSec: 3780,
      totalVolumeKg: 9420,
      totalSets: 10,
      prCount: 2,
      exercises: [
        {
          exerciseId: "ex-squat",
          name: "Barbell Back Squat",
          primaryMuscle: "Quads",
          sets: [
            { setNumber: 1, setType: "working", weightKg: 100, reps: 6, rpe: 7.5, estimated1RmKg: 120, isPr: false },
            { setNumber: 2, setType: "working", weightKg: 105, reps: 5, rpe: 8, estimated1RmKg: 122.5, isPr: false },
            { setNumber: 3, setType: "working", weightKg: 107.5, reps: 5, rpe: 8.5, estimated1RmKg: 125.4, isPr: true },
          ],
        },
        {
          exerciseId: "ex-rdl",
          name: "Barbell Romanian Deadlift (RDL)",
          primaryMuscle: "Hamstrings",
          sets: [
            { setNumber: 1, setType: "working", weightKg: 95, reps: 8, rpe: 8, estimated1RmKg: 120.3, isPr: false },
            { setNumber: 2, setType: "working", weightKg: 100, reps: 8, rpe: 8.5, estimated1RmKg: 126.7, isPr: true },
          ],
        },
      ],
    },
  ];

  const bodyMetrics: BodyMetricEntry[] = [
    { loggedDate: isoDaysAgo(13), weightKg: 75.1, waistCm: 81.5 },
    { loggedDate: isoDaysAgo(11), weightKg: 74.9 },
    { loggedDate: isoDaysAgo(9), weightKg: 75.2 }, // realistic sodium bump
    { loggedDate: isoDaysAgo(7), weightKg: 74.7, waistCm: 81.0 },
    { loggedDate: isoDaysAgo(5), weightKg: 74.5 },
    { loggedDate: isoDaysAgo(3), weightKg: 74.6 },
    { loggedDate: isoDaysAgo(1), weightKg: 74.3 },
    { loggedDate: isoDaysAgo(0), weightKg: 74.2, bodyFatPct: 14.8, waistCm: 80.5, chestCm: 102.0, armCm: 37.5, thighCm: 58.0 },
  ];

  const today = isoDaysAgo(0);
  const foodLogs: FoodLogEntry[] = [
    {
      id: "fl-seed-1",
      loggedDate: today,
      mealSlot: "breakfast",
      foodName: "Rolled Oats (Dry)",
      brand: "USDA Whole Foods",
      grams: 80,
      caloriesKcal: 303,
      proteinG: 10.6,
      carbsG: 54.2,
      fatG: 5.2,
      entrySource: "database",
    },
    {
      id: "fl-seed-2",
      loggedDate: today,
      mealSlot: "breakfast",
      foodName: "Whey Protein Isolate Powder",
      brand: "Athletic Standard",
      grams: 32,
      caloriesKcal: 120,
      proteinG: 26.0,
      carbsG: 1.4,
      fatG: 1.0,
      entrySource: "database",
    },
    {
      id: "fl-seed-3",
      loggedDate: today,
      mealSlot: "lunch",
      foodName: "Chicken Breast (Cooked, Roasted)",
      brand: "USDA Whole Foods",
      grams: 180,
      caloriesKcal: 297,
      proteinG: 55.8,
      carbsG: 0,
      fatG: 6.5,
      entrySource: "database",
    },
    {
      id: "fl-seed-4",
      loggedDate: today,
      mealSlot: "lunch",
      foodName: "White Jasmine Rice (Cooked)",
      brand: "USDA Whole Foods",
      grams: 220,
      caloriesKcal: 286,
      proteinG: 5.9,
      carbsG: 62.0,
      fatG: 0.7,
      entrySource: "database",
    },
  ];

  const hydrationLogs: HydrationEntry[] = [
    { id: "hy-1", loggedDate: today, amountMl: 500, createdAt: new Date().toISOString() },
    { id: "hy-2", loggedDate: today, amountMl: 500, createdAt: new Date().toISOString() },
    { id: "hy-3", loggedDate: today, amountMl: 350, createdAt: new Date().toISOString() },
  ];

  const recoveryCheckins: RecoveryCheckinEntry[] = [
    {
      loggedDate: isoDaysAgo(3),
      sleepHours: 7.5,
      sleepQuality: 4,
      energyLevel: 4,
      sorenessLevel: 2,
      stressLevel: 2,
      stepsCount: 9200,
      soreMuscles: [],
      completedHabits: ["creatine", "mobility", "steps"],
      readinessScore: 81,
    },
    {
      loggedDate: isoDaysAgo(2),
      sleepHours: 6.5,
      sleepQuality: 3,
      energyLevel: 3,
      sorenessLevel: 3,
      stressLevel: 3,
      stepsCount: 7800,
      soreMuscles: ["Quads", "Hamstrings"],
      completedHabits: ["creatine"],
      readinessScore: 66,
    },
    {
      loggedDate: isoDaysAgo(1),
      sleepHours: 8.0,
      sleepQuality: 4,
      energyLevel: 4,
      sorenessLevel: 3,
      stressLevel: 2,
      stepsCount: 10400,
      soreMuscles: ["Quads"],
      completedHabits: ["creatine", "mobility", "steps", "sunlight"],
      readinessScore: 79,
    },
    {
      loggedDate: today,
      sleepHours: 7.8,
      sleepQuality: 4,
      energyLevel: 4,
      sorenessLevel: 2,
      stressLevel: 2,
      stepsCount: 6450,
      soreMuscles: [],
      completedHabits: ["creatine", "sunlight"],
      readinessScore: 83,
    },
  ];

  return { workouts, bodyMetrics, foodLogs, hydrationLogs, recoveryCheckins };
}

export interface FitnessDataState {
  userId: string | null;
  userEmail: string | null;
  syncState: "local" | "syncing" | "synced";

  routines: RoutineTemplate[];
  customExercises: CatalogExercise[];
  customFoods: FoodCatalogItem[];
  workoutHistory: CompletedWorkoutSession[];
  foodLogs: FoodLogEntry[];
  hydrationLogs: HydrationEntry[];
  bodyMetrics: BodyMetricEntry[];
  progressPhotos: ProgressPhotoEntry[];
  recoveryCheckins: RecoveryCheckinEntry[];

  setAuthUser: (userId: string | null, email: string | null) => void;
  setSyncState: (syncState: "local" | "syncing" | "synced") => void;

  addRoutine: (routine: Omit<RoutineTemplate, "id">) => RoutineTemplate;
  deleteRoutine: (id: string) => void;
  addCustomExercise: (ex: Omit<CatalogExercise, "id" | "slug">) => CatalogExercise;

  completeWorkoutSession: (params: {
    routineId?: string | null;
    title: string;
    durationSec: number;
    notes?: string;
    exercises: {
      exerciseId: string;
      name: string;
      primaryMuscle: string;
      sets: {
        setNumber: number;
        setType: SetType;
        weightKg: number;
        reps: number;
        rpe: number | null;
      }[];
    }[];
  }) => CompletedWorkoutSession;
  deleteWorkoutSession: (id: string) => void;

  addFoodLog: (entry: Omit<FoodLogEntry, "id">) => void;
  deleteFoodLog: (id: string) => void;
  copyMealFromPreviousDay: (targetDate: string, fromDate: string, slot?: MealSlot) => number;
  addCustomFood: (item: Omit<FoodCatalogItem, "id" | "source">) => FoodCatalogItem;

  addHydration: (loggedDate: string, amountMl: number) => void;
  resetHydrationForDate: (loggedDate: string) => void;

  upsertBodyMetric: (entry: BodyMetricEntry) => void;
  addProgressPhoto: (photo: Omit<ProgressPhotoEntry, "id">) => void;
  deleteProgressPhoto: (id: string) => void;

  upsertRecoveryCheckin: (
    entry: Omit<RecoveryCheckinEntry, "readinessScore">,
    sleepTargetHours?: number
  ) => RecoveryCheckinEntry;
  toggleDailyHabit: (loggedDate: string, habitId: string) => void;

  hydrateFromCloud: (payload: Partial<FitnessDataState>) => void;
  resetToCleanSlate: () => void;
}

const initialSeed = createInitialBaseline();

export const useFitnessStore = create<FitnessDataState>()(
  persist(
    (set, get) => ({
      userId: null,
      userEmail: null,
      syncState: "local",

      routines: STARTER_ROUTINES,
      customExercises: [],
      customFoods: [],
      workoutHistory: initialSeed.workouts,
      foodLogs: initialSeed.foodLogs,
      hydrationLogs: initialSeed.hydrationLogs,
      bodyMetrics: initialSeed.bodyMetrics,
      progressPhotos: [],
      recoveryCheckins: initialSeed.recoveryCheckins,

      setAuthUser: (userId, userEmail) =>
        set({ userId, userEmail, syncState: userId ? "synced" : "local" }),

      setSyncState: (syncState) => set({ syncState }),

      addRoutine: (routineInput) => {
        const routine: RoutineTemplate = { ...routineInput, id: uid() };
        set((state) => ({ routines: [routine, ...state.routines] }));

        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("routines").insert({
            id: routine.id,
            user_id: userId,
            title: routine.title,
            split_tag: routine.splitTag,
            notes: routine.notes ?? null,
          });
        }
        return routine;
      },

      deleteRoutine: (id) => {
        set((state) => ({
          routines: state.routines.filter((r) => r.id !== id),
        }));
        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("routines").delete().eq("id", id);
        }
      },

      addCustomExercise: (input) => {
        const created: CatalogExercise = {
          ...input,
          id: uid(),
          slug: input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          isCustom: true,
        };
        set((state) => ({
          customExercises: [created, ...state.customExercises],
        }));

        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("exercises").insert({
            id: created.id,
            created_by_user_id: userId,
            name: created.name,
            primary_muscle: created.primaryMuscle,
            secondary_muscles: created.secondaryMuscles,
            equipment: created.equipment,
            category: created.category,
            instructions: created.instructions,
            is_system: false,
          });
        }
        return created;
      },

      completeWorkoutSession: (params) => {
        const history = get().workoutHistory;
        // Build historical best 1RM per exercise name to detect PRs accurately
        const best1RmByExercise = new Map<string, number>();
        for (const session of history) {
          for (const ex of session.exercises) {
            for (const s of ex.sets) {
              const prev = best1RmByExercise.get(ex.name) ?? 0;
              if (s.estimated1RmKg > prev) {
                best1RmByExercise.set(ex.name, s.estimated1RmKg);
              }
            }
          }
        }

        let totalVolumeKg = 0;
        let totalSets = 0;
        let prCount = 0;

        const completedExercises: CompletedWorkoutExercise[] = params.exercises.map(
          (ex) => {
            let runningBest = best1RmByExercise.get(ex.name) ?? 0;
            const sets: CompletedWorkoutSet[] = ex.sets.map((s) => {
              const est1Rm =
                s.setType === "warmup"
                  ? 0
                  : estimateOneRepMax(s.weightKg, s.reps);
              if (s.setType !== "warmup") {
                totalVolumeKg += s.weightKg * s.reps;
                totalSets += 1;
              }
              const isPr = est1Rm > 0 && est1Rm > runningBest;
              if (isPr) {
                runningBest = est1Rm;
                prCount += 1;
              }
              return {
                setNumber: s.setNumber,
                setType: s.setType,
                weightKg: s.weightKg,
                reps: s.reps,
                rpe: s.rpe,
                estimated1RmKg: est1Rm,
                isPr,
              };
            });

            return {
              exerciseId: ex.exerciseId,
              name: ex.name,
              primaryMuscle: ex.primaryMuscle,
              sets,
            };
          }
        );

        const session: CompletedWorkoutSession = {
          id: uid(),
          routineId: params.routineId ?? null,
          title: params.title,
          completedAt: new Date().toISOString(),
          durationSec: params.durationSec,
          totalVolumeKg: Math.round(totalVolumeKg),
          totalSets,
          prCount,
          notes: params.notes,
          exercises: completedExercises,
        };

        set((state) => ({
          workoutHistory: [session, ...state.workoutHistory],
        }));

        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void (async () => {
            const { error } = await supabase.from("workout_sessions").insert({
              id: session.id,
              user_id: userId,
              title: session.title,
              completed_at: session.completedAt,
              duration_sec: session.durationSec,
              total_volume_kg: session.totalVolumeKg,
              total_sets: session.totalSets,
              pr_count: session.prCount,
              notes: session.notes ?? null,
            });
            if (!error) {
              for (let i = 0; i < session.exercises.length; i++) {
                const ex = session.exercises[i];
                const workoutExId = uid();
                const { error: exErr } = await supabase
                  .from("workout_exercises")
                  .insert({
                    id: workoutExId,
                    workout_session_id: session.id,
                    user_id: userId,
                    exercise_name: ex.name,
                    primary_muscle: ex.primaryMuscle,
                    sort_order: i,
                  });
                if (!exErr && ex.sets.length > 0) {
                  await supabase.from("workout_sets").insert(
                    ex.sets.map((s) => ({
                      workout_exercise_id: workoutExId,
                      user_id: userId,
                      set_number: s.setNumber,
                      set_type: s.setType,
                      weight_kg: s.weightKg,
                      reps: s.reps,
                      rpe: s.rpe,
                      estimated_1rm_kg: s.estimated1RmKg,
                      is_pr: s.isPr,
                    }))
                  );
                }
              }
            }
          })();
        }

        return session;
      },

      deleteWorkoutSession: (id) => {
        set((state) => ({
          workoutHistory: state.workoutHistory.filter((w) => w.id !== id),
        }));
        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("workout_sessions").delete().eq("id", id);
        }
      },

      addFoodLog: (entryInput) => {
        const entry: FoodLogEntry = { ...entryInput, id: uid() };
        set((state) => ({ foodLogs: [...state.foodLogs, entry] }));

        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("food_logs").insert({
            id: entry.id,
            user_id: userId,
            logged_date: entry.loggedDate,
            meal_slot: entry.mealSlot,
            food_name: entry.foodName,
            brand: entry.brand ?? null,
            serving_grams: entry.grams,
            calories_kcal: entry.caloriesKcal,
            protein_g: entry.proteinG,
            carbs_g: entry.carbsG,
            fat_g: entry.fatG,
            entry_source: entry.entrySource,
          });
        }
      },

      deleteFoodLog: (id) => {
        set((state) => ({
          foodLogs: state.foodLogs.filter((f) => f.id !== id),
        }));
        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("food_logs").delete().eq("id", id);
        }
      },

      copyMealFromPreviousDay: (targetDate, fromDate, slot) => {
        const matches = get().foodLogs.filter(
          (f) => f.loggedDate === fromDate && (!slot || f.mealSlot === slot)
        );
        if (matches.length === 0) return 0;
        for (const item of matches) {
          get().addFoodLog({
            loggedDate: targetDate,
            mealSlot: item.mealSlot,
            foodName: item.foodName,
            brand: item.brand,
            grams: item.grams,
            caloriesKcal: item.caloriesKcal,
            proteinG: item.proteinG,
            carbsG: item.carbsG,
            fatG: item.fatG,
            entrySource: item.entrySource,
          });
        }
        return matches.length;
      },

      addCustomFood: (item) => {
        const created: FoodCatalogItem = {
          ...item,
          id: uid(),
          source: "custom",
        };
        set((state) => ({
          customFoods: [created, ...state.customFoods],
        }));

        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("food_items").insert({
            id: created.id,
            created_by_user_id: userId,
            name: created.name,
            brand: created.brand || "Custom",
            serving_size_g: created.servingSizeG,
            serving_label: created.servingLabel,
            kcal_per_100g: created.kcalPer100g,
            protein_per_100g: created.proteinPer100g,
            carbs_per_100g: created.carbsPer100g,
            fat_per_100g: created.fatPer100g,
            is_verified: false,
          });
        }
        return created;
      },

      addHydration: (loggedDate, amountMl) => {
        const entry: HydrationEntry = {
          id: uid(),
          loggedDate,
          amountMl,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          hydrationLogs: [...state.hydrationLogs, entry],
        }));
        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("hydration_logs").insert({
            id: entry.id,
            user_id: userId,
            logged_date: loggedDate,
            amount_ml: amountMl,
          });
        }
      },

      resetHydrationForDate: (loggedDate) => {
        set((state) => ({
          hydrationLogs: state.hydrationLogs.filter(
            (h) => h.loggedDate !== loggedDate
          ),
        }));
        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase
            .from("hydration_logs")
            .delete()
            .eq("user_id", userId)
            .eq("logged_date", loggedDate);
        }
      },

      upsertBodyMetric: (entry) => {
        set((state) => {
          const existingIdx = state.bodyMetrics.findIndex(
            (b) => b.loggedDate === entry.loggedDate
          );
          if (existingIdx >= 0) {
            const copy = [...state.bodyMetrics];
            copy[existingIdx] = { ...copy[existingIdx], ...entry };
            return { bodyMetrics: copy };
          }
          return { bodyMetrics: [...state.bodyMetrics, entry] };
        });

        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("body_metrics").upsert(
            {
              user_id: userId,
              logged_date: entry.loggedDate,
              weight_kg: entry.weightKg,
              body_fat_pct: entry.bodyFatPct ?? null,
              waist_cm: entry.waistCm ?? null,
              chest_cm: entry.chestCm ?? null,
              arm_cm: entry.armCm ?? null,
              thigh_cm: entry.thighCm ?? null,
              notes: entry.notes ?? null,
            },
            { onConflict: "user_id,logged_date" }
          );
        }
      },

      addProgressPhoto: (photoInput) => {
        const created: ProgressPhotoEntry = { ...photoInput, id: uid() };
        set((state) => ({
          progressPhotos: [created, ...state.progressPhotos],
        }));
      },

      deleteProgressPhoto: (id) => {
        set((state) => ({
          progressPhotos: state.progressPhotos.filter((p) => p.id !== id),
        }));
      },

      upsertRecoveryCheckin: (entryInput, sleepTargetHours = 8) => {
        // Compute acute (7d) vs chronic (28d weekly avg) workout volume for transparent Readiness Score
        const now = Date.now();
        const workouts = get().workoutHistory;
        const acute7d = workouts
          .filter((w) => now - new Date(w.completedAt).getTime() <= 7 * 86400_000)
          .reduce((acc, w) => acc + w.totalVolumeKg, 0);
        const total28d = workouts
          .filter((w) => now - new Date(w.completedAt).getTime() <= 28 * 86400_000)
          .reduce((acc, w) => acc + w.totalVolumeKg, 0);
        const chronicWeekly = total28d > 0 ? total28d / 4 : acute7d;

        const readiness = calculateReadinessScore({
          sleepHours: entryInput.sleepHours,
          sleepTargetHours,
          sleepQuality: entryInput.sleepQuality,
          energyLevel: entryInput.energyLevel,
          sorenessLevel: entryInput.sorenessLevel,
          stressLevel: entryInput.stressLevel,
          acuteVolume7dKg: acute7d,
          chronicWeeklyBaseline28dKg: chronicWeekly,
        });

        const fullEntry: RecoveryCheckinEntry = {
          ...entryInput,
          readinessScore: readiness.totalScore,
        };

        set((state) => {
          const idx = state.recoveryCheckins.findIndex(
            (r) => r.loggedDate === fullEntry.loggedDate
          );
          if (idx >= 0) {
            const copy = [...state.recoveryCheckins];
            copy[idx] = fullEntry;
            return { recoveryCheckins: copy };
          }
          return { recoveryCheckins: [...state.recoveryCheckins, fullEntry] };
        });

        const { userId } = get();
        const supabase = createSupabaseBrowserClient();
        if (userId && supabase) {
          void supabase.from("recovery_checkins").upsert(
            {
              user_id: userId,
              logged_date: fullEntry.loggedDate,
              sleep_hours: fullEntry.sleepHours,
              sleep_quality: fullEntry.sleepQuality,
              energy_level: fullEntry.energyLevel,
              soreness_level: fullEntry.sorenessLevel,
              stress_level: fullEntry.stressLevel,
              steps_count: fullEntry.stepsCount,
              readiness_score: fullEntry.readinessScore,
              sore_muscles: fullEntry.soreMuscles,
              completed_habits: fullEntry.completedHabits,
              notes: fullEntry.notes ?? null,
            },
            { onConflict: "user_id,logged_date" }
          );
        }

        return fullEntry;
      },

      toggleDailyHabit: (loggedDate, habitId) => {
        const existing = get().recoveryCheckins.find(
          (r) => r.loggedDate === loggedDate
        );
        const base: Omit<RecoveryCheckinEntry, "readinessScore"> = existing
          ? { ...existing }
          : {
              loggedDate,
              sleepHours: 7.5,
              sleepQuality: 4,
              energyLevel: 4,
              sorenessLevel: 2,
              stressLevel: 2,
              stepsCount: 0,
              soreMuscles: [],
              completedHabits: [],
            };

        const has = base.completedHabits.includes(habitId);
        const completedHabits = has
          ? base.completedHabits.filter((h) => h !== habitId)
          : [...base.completedHabits, habitId];

        get().upsertRecoveryCheckin({ ...base, completedHabits });
      },

      hydrateFromCloud: (payload) => set((state) => ({ ...state, ...payload })),

      resetToCleanSlate: () =>
        set({
          workoutHistory: [],
          foodLogs: [],
          hydrationLogs: [],
          bodyMetrics: [],
          progressPhotos: [],
          recoveryCheckins: [],
        }),
    }),
    {
      name: "dizzyfit-athletic-data-v1",
    }
  )
);
