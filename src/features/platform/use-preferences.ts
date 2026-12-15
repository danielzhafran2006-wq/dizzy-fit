"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ActivityLevel,
  BiologicalSex,
  FitnessGoal,
  LengthUnit,
  WeightUnit,
} from "@/lib/math/fitness";

export type BrandAccent = "ember" | "lime" | "cobalt";

export interface UserPreferencesState {
  displayName: string;
  weightUnit: WeightUnit;
  lengthUnit: LengthUnit;
  accent: BrandAccent;
  sex: BiologicalSex;
  ageYears: number;
  heightCm: number;
  currentWeightKg: number;
  activityLevel: ActivityLevel;
  primaryGoal: FitnessGoal;
  sleepTargetHours: number;
  caloriesTarget: number;
  proteinTargetG: number;
  carbsTargetG: number;
  fatTargetG: number;
  waterTargetMl: number;
  onboardingComplete: boolean;
  setPreferences: (partial: Partial<UserPreferencesState>) => void;
}

export const usePreferencesStore = create<UserPreferencesState>()(
  persist(
    (set) => ({
      displayName: "Athlete",
      weightUnit: "kg",
      lengthUnit: "cm",
      accent: "ember",
      sex: "male",
      ageYears: 25,
      heightCm: 175,
      currentWeightKg: 74,
      activityLevel: "moderate",
      primaryGoal: "recomp",
      sleepTargetHours: 8,
      caloriesTarget: 2450,
      proteinTargetG: 155,
      carbsTargetG: 270,
      fatTargetG: 72,
      waterTargetMl: 2800,
      onboardingComplete: false,
      setPreferences: (partial) => set((state) => ({ ...state, ...partial })),
    }),
    {
      name: "dizzyfit-preferences-v1",
    }
  )
);
