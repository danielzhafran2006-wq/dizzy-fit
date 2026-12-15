"use client";

import * as React from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useFitnessStore, type MealSlot } from "@/features/platform/fitness-store";
import {
  usePreferencesStore,
  type BrandAccent,
} from "@/features/platform/use-preferences";
import type {
  ActivityLevel,
  BiologicalSex,
  FitnessGoal,
  LengthUnit,
  WeightUnit,
} from "@/lib/math/fitness";

export function SupabaseCloudSync() {
  const setAuthUser = useFitnessStore((s) => s.setAuthUser);
  const setSyncState = useFitnessStore((s) => s.setSyncState);
  const hydrateFromCloud = useFitnessStore((s) => s.hydrateFromCloud);
  const setPreferences = usePreferencesStore((s) => s.setPreferences);

  React.useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const pullUserData = async (userId: string, email: string | null) => {
      setAuthUser(userId, email);
      setSyncState("syncing");

      const [
        profileRes,
        targetsRes,
        foodLogsRes,
        hydrationRes,
        bodyRes,
        recoveryRes,
      ] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase
          .from("nutrition_targets")
          .select("*")
          .eq("user_id", userId)
          .maybeSingle(),
        supabase
          .from("food_logs")
          .select("*")
          .eq("user_id", userId)
          .order("logged_date", { ascending: false })
          .limit(200),
        supabase
          .from("hydration_logs")
          .select("*")
          .eq("user_id", userId)
          .order("logged_date", { ascending: false })
          .limit(100),
        supabase
          .from("body_metrics")
          .select("*")
          .eq("user_id", userId)
          .order("logged_date", { ascending: true })
          .limit(120),
        supabase
          .from("recovery_checkins")
          .select("*")
          .eq("user_id", userId)
          .order("logged_date", { ascending: true })
          .limit(90),
      ]);

      if (profileRes.data) {
        const p = profileRes.data;
        setPreferences({
          displayName: p.display_name,
          weightUnit: p.unit_weight as WeightUnit,
          lengthUnit: p.unit_length as LengthUnit,
          sex: p.sex as BiologicalSex,
          ageYears: p.age_years,
          heightCm: Number(p.height_cm),
          activityLevel: p.activity_level as ActivityLevel,
          primaryGoal: p.primary_goal as FitnessGoal,
          sleepTargetHours: Number(p.sleep_target_hours),
          accent: p.brand_accent as BrandAccent,
          onboardingComplete: p.onboarding_completed,
        });
      }

      if (targetsRes.data) {
        const t = targetsRes.data;
        setPreferences({
          caloriesTarget: t.calories_kcal,
          proteinTargetG: t.protein_g,
          carbsTargetG: t.carbs_g,
          fatTargetG: t.fat_g,
          waterTargetMl: t.water_ml,
        });
      }

      const cloudPayload: Parameters<typeof hydrateFromCloud>[0] = {};

      if (foodLogsRes.data && foodLogsRes.data.length > 0) {
        cloudPayload.foodLogs = foodLogsRes.data.map((f) => ({
          id: f.id,
          loggedDate: f.logged_date,
          mealSlot: f.meal_slot as MealSlot,
          foodName: f.food_name,
          brand: f.brand ?? undefined,
          grams: Number(f.serving_grams),
          caloriesKcal: Number(f.calories_kcal),
          proteinG: Number(f.protein_g),
          carbsG: Number(f.carbs_g),
          fatG: Number(f.fat_g),
          entrySource: f.entry_source as
            | "manual"
            | "database"
            | "barcode"
            | "recipe"
            | "ai_photo",
        }));
      }

      if (hydrationRes.data && hydrationRes.data.length > 0) {
        cloudPayload.hydrationLogs = hydrationRes.data.map((h) => ({
          id: h.id,
          loggedDate: h.logged_date,
          amountMl: h.amount_ml,
          createdAt: h.created_at,
        }));
      }

      if (bodyRes.data && bodyRes.data.length > 0) {
        cloudPayload.bodyMetrics = bodyRes.data
          .filter((b) => b.weight_kg !== null)
          .map((b) => ({
            loggedDate: b.logged_date,
            weightKg: Number(b.weight_kg),
            bodyFatPct: b.body_fat_pct ? Number(b.body_fat_pct) : null,
            waistCm: b.waist_cm ? Number(b.waist_cm) : null,
            chestCm: b.chest_cm ? Number(b.chest_cm) : null,
            armCm: b.arm_cm ? Number(b.arm_cm) : null,
            thighCm: b.thigh_cm ? Number(b.thigh_cm) : null,
            notes: b.notes ?? undefined,
          }));
      }

      if (recoveryRes.data && recoveryRes.data.length > 0) {
        cloudPayload.recoveryCheckins = recoveryRes.data.map((r) => ({
          loggedDate: r.logged_date,
          sleepHours: Number(r.sleep_hours),
          sleepQuality: r.sleep_quality,
          energyLevel: r.energy_level,
          sorenessLevel: r.soreness_level,
          stressLevel: r.stress_level,
          stepsCount: r.steps_count,
          soreMuscles: r.sore_muscles ?? [],
          completedHabits: r.completed_habits ?? [],
          readinessScore: r.readiness_score,
          notes: r.notes ?? undefined,
        }));
      }

      if (Object.keys(cloudPayload).length > 0) {
        hydrateFromCloud(cloudPayload);
      }

      setSyncState("synced");
    };

    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        void pullUserData(data.user.id, data.user.email ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void pullUserData(session.user.id, session.user.email ?? null);
      } else {
        setAuthUser(null, null);
      }
    });

    return () => subscription.unsubscribe();
  }, [hydrateFromCloud, setAuthUser, setPreferences, setSyncState]);

  return null;
}
