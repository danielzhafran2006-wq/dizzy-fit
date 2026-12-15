"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SetType = "warmup" | "working" | "drop" | "failure";

export interface ActiveWorkoutSet {
  id: string;
  setNumber: number;
  setType: SetType;
  weightKg: number;
  reps: number;
  rpe: number | null;
  completed: boolean;
  previousHint?: string;
}

export interface ActiveWorkoutExercise {
  id: string;
  exerciseId: string;
  name: string;
  primaryMuscle: string;
  equipment: string;
  restTargetSec: number;
  supersetGroup?: string | null;
  notes?: string;
  sets: ActiveWorkoutSet[];
}

export interface ActiveWorkoutState {
  isActive: boolean;
  sessionId: string | null;
  routineId: string | null;
  title: string;
  startedAtMs: number | null;
  exercises: ActiveWorkoutExercise[];
  restEndsAtMs: number | null;
  restDurationSec: number;
  notes: string;

  startWorkout: (params: {
    title: string;
    routineId?: string | null;
    exercises?: ActiveWorkoutExercise[];
  }) => void;
  addExercise: (exercise: {
    exerciseId: string;
    name: string;
    primaryMuscle: string;
    equipment: string;
    previousHint?: string;
  }) => void;
  removeExercise: (workoutExerciseId: string) => void;
  addSet: (workoutExerciseId: string) => void;
  removeSet: (workoutExerciseId: string, setId: string) => void;
  updateSet: (
    workoutExerciseId: string,
    setId: string,
    patch: Partial<ActiveWorkoutSet>
  ) => void;
  toggleSetComplete: (workoutExerciseId: string, setId: string) => void;
  startRestTimer: (seconds: number) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  skipRestTimer: () => void;
  setNotes: (notes: string) => void;
  setTitle: (title: string) => void;
  discardWorkout: () => void;
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const useActiveWorkoutStore = create<ActiveWorkoutState>()(
  persist(
    (set, get) => ({
      isActive: false,
      sessionId: null,
      routineId: null,
      title: "Evening Session",
      startedAtMs: null,
      exercises: [],
      restEndsAtMs: null,
      restDurationSec: 90,
      notes: "",

      startWorkout: ({ title, routineId = null, exercises = [] }) => {
        set({
          isActive: true,
          sessionId: uid(),
          routineId,
          title,
          startedAtMs: Date.now(),
          exercises,
          restEndsAtMs: null,
          notes: "",
        });
      },

      addExercise: ({
        exerciseId,
        name,
        primaryMuscle,
        equipment,
        previousHint,
      }) => {
        const nextEx: ActiveWorkoutExercise = {
          id: uid(),
          exerciseId,
          name,
          primaryMuscle,
          equipment,
          restTargetSec: 90,
          sets: [
            {
              id: uid(),
              setNumber: 1,
              setType: "working",
              weightKg: equipment === "Bodyweight" ? 0 : 40,
              reps: 8,
              rpe: 8,
              completed: false,
              previousHint,
            },
            {
              id: uid(),
              setNumber: 2,
              setType: "working",
              weightKg: equipment === "Bodyweight" ? 0 : 40,
              reps: 8,
              rpe: 8,
              completed: false,
              previousHint,
            },
            {
              id: uid(),
              setNumber: 3,
              setType: "working",
              weightKg: equipment === "Bodyweight" ? 0 : 40,
              reps: 8,
              rpe: 8.5,
              completed: false,
              previousHint,
            },
          ],
        };
        set((state) => ({ exercises: [...state.exercises, nextEx] }));
      },

      removeExercise: (workoutExerciseId) => {
        set((state) => ({
          exercises: state.exercises.filter((e) => e.id !== workoutExerciseId),
        }));
      },

      addSet: (workoutExerciseId) => {
        set((state) => ({
          exercises: state.exercises.map((ex) => {
            if (ex.id !== workoutExerciseId) return ex;
            const last = ex.sets[ex.sets.length - 1];
            const nextSet: ActiveWorkoutSet = {
              id: uid(),
              setNumber: ex.sets.length + 1,
              setType: "working",
              weightKg: last ? last.weightKg : 20,
              reps: last ? last.reps : 8,
              rpe: last ? last.rpe : 8,
              completed: false,
              previousHint: last?.previousHint,
            };
            return { ...ex, sets: [...ex.sets, nextSet] };
          }),
        }));
      },

      removeSet: (workoutExerciseId, setId) => {
        set((state) => ({
          exercises: state.exercises.map((ex) => {
            if (ex.id !== workoutExerciseId) return ex;
            const filtered = ex.sets
              .filter((s) => s.id !== setId)
              .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
            return { ...ex, sets: filtered };
          }),
        }));
      },

      updateSet: (workoutExerciseId, setId, patch) => {
        set((state) => ({
          exercises: state.exercises.map((ex) => {
            if (ex.id !== workoutExerciseId) return ex;
            return {
              ...ex,
              sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
            };
          }),
        }));
      },

      toggleSetComplete: (workoutExerciseId, setId) => {
        const state = get();
        let shouldStartRest = false;
        let restSec = 90;

        const nextExercises = state.exercises.map((ex) => {
          if (ex.id !== workoutExerciseId) return ex;
          restSec = ex.restTargetSec || 90;
          return {
            ...ex,
            sets: ex.sets.map((s) => {
              if (s.id !== setId) return s;
              const nextCompleted = !s.completed;
              if (nextCompleted) shouldStartRest = true;
              return { ...s, completed: nextCompleted };
            }),
          };
        });

        set({
          exercises: nextExercises,
          ...(shouldStartRest
            ? {
                restEndsAtMs: Date.now() + restSec * 1000,
                restDurationSec: restSec,
              }
            : {}),
        });
      },

      startRestTimer: (seconds) => {
        set({
          restEndsAtMs: Date.now() + seconds * 1000,
          restDurationSec: seconds,
        });
      },

      adjustRestTimer: (deltaSeconds) => {
        set((state) => {
          const base = state.restEndsAtMs ?? Date.now();
          const nextEnd = Math.max(Date.now(), base + deltaSeconds * 1000);
          return {
            restEndsAtMs: nextEnd > Date.now() ? nextEnd : null,
            restDurationSec: Math.max(15, state.restDurationSec + deltaSeconds),
          };
        });
      },

      skipRestTimer: () => set({ restEndsAtMs: null }),

      setNotes: (notes) => set({ notes }),
      setTitle: (title) => set({ title }),

      discardWorkout: () =>
        set({
          isActive: false,
          sessionId: null,
          routineId: null,
          startedAtMs: null,
          exercises: [],
          restEndsAtMs: null,
          notes: "",
        }),
    }),
    {
      name: "dizzyfit-active-workout-v1",
    }
  )
);
