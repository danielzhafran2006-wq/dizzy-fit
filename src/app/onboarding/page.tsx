"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check } from "@phosphor-icons/react";
import {
  calculateBmrMifflinStJeor,
  calculateMacroTargets,
  calculateTdee,
  type ActivityLevel,
  type BiologicalSex,
  type FitnessGoal,
  type WeightUnit,
} from "@/lib/math/fitness";
import {
  usePreferencesStore,
  type BrandAccent,
} from "@/features/platform/use-preferences";
import { useFitnessStore } from "@/features/platform/fitness-store";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NumberStepper } from "@/components/ui/number-stepper";

export default function OnboardingPage() {
  const router = useRouter();
  const prefs = usePreferencesStore();
  const userId = useFitnessStore((s) => s.userId);
  const upsertBodyMetric = useFitnessStore((s) => s.upsertBodyMetric);

  const [step, setStep] = React.useState(1);
  const [displayName, setDisplayName] = React.useState(prefs.displayName);
  const [weightUnit, setWeightUnit] = React.useState<WeightUnit>(prefs.weightUnit);
  const [sex, setSex] = React.useState<BiologicalSex>(prefs.sex);
  const [ageYears, setAgeYears] = React.useState(prefs.ageYears);
  const [heightCm, setHeightCm] = React.useState(prefs.heightCm);
  const [weightKg, setWeightKg] = React.useState(prefs.currentWeightKg);
  const [activityLevel, setActivityLevel] = React.useState<ActivityLevel>(
    prefs.activityLevel
  );
  const [goal, setGoal] = React.useState<FitnessGoal>(prefs.primaryGoal);
  const [accent, setAccent] = React.useState<BrandAccent>(prefs.accent);
  const [sleepTarget, setSleepTarget] = React.useState(prefs.sleepTargetHours);

  const bmr = calculateBmrMifflinStJeor({
    sex,
    weightKg,
    heightCm,
    ageYears,
  });
  const tdee = calculateTdee(bmr, activityLevel);
  const computedMacros = calculateMacroTargets({
    weightKg,
    tdee,
    goal,
  });

  const [overrides, setOverrides] = React.useState<{
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  }>({});

  const calories = overrides.calories ?? computedMacros.caloriesKcal;
  const protein = overrides.protein ?? computedMacros.proteinG;
  const carbs = overrides.carbs ?? computedMacros.carbsG;
  const fat = overrides.fat ?? computedMacros.fatG;

  const setCalories = (val: number) =>
    setOverrides((p) => ({ ...p, calories: val }));
  const setProtein = (val: number) =>
    setOverrides((p) => ({ ...p, protein: val }));
  const setCarbs = (val: number) => setOverrides((p) => ({ ...p, carbs: val }));
  const setFat = (val: number) => setOverrides((p) => ({ ...p, fat: val }));

  React.useEffect(() => {
    document.documentElement.setAttribute("data-accent", accent);
  }, [accent]);

  const handleFinish = async () => {
    prefs.setPreferences({
      displayName: displayName.trim() || "Athlete",
      weightUnit,
      lengthUnit: weightUnit === "lb" ? "in" : "cm",
      sex,
      ageYears,
      heightCm,
      currentWeightKg: weightKg,
      activityLevel,
      primaryGoal: goal,
      accent,
      sleepTargetHours: sleepTarget,
      caloriesTarget: calories,
      proteinTargetG: protein,
      carbsTargetG: carbs,
      fatTargetG: fat,
      waterTargetMl: computedMacros.waterMl,
      onboardingComplete: true,
    });

    const today = new Date().toISOString().slice(0, 10);
    upsertBodyMetric({
      loggedDate: today,
      weightKg,
    });

    const supabase = createSupabaseBrowserClient();
    if (userId && supabase) {
      await Promise.all([
        supabase.from("profiles").upsert({
          id: userId,
          display_name: displayName.trim() || "Athlete",
          unit_weight: weightUnit,
          unit_length: weightUnit === "lb" ? "in" : "cm",
          sex,
          age_years: ageYears,
          height_cm: heightCm,
          activity_level: activityLevel,
          primary_goal: goal,
          sleep_target_hours: sleepTarget,
          brand_accent: accent,
          onboarding_completed: true,
        }),
        supabase.from("nutrition_targets").upsert(
          {
            user_id: userId,
            calories_kcal: calories,
            protein_g: protein,
            carbs_g: carbs,
            fat_g: fat,
            water_ml: computedMacros.waterMl,
          },
          { onConflict: "user_id" }
        ),
      ]);
    }

    toast.success("Athletic baseline calibrated.");
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-lg space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background font-black text-xs">
              DF
            </div>
            <span className="text-sm font-extrabold tracking-tight">
              ATHLETE CALIBRATION
            </span>
          </div>
          <span className="num text-xs font-bold text-muted-foreground">
            STEP {step} / 3
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-border"
              }`}
            />
          ))}
        </div>

        {step === 1 ? (
          <Card>
            <CardHeader>
              <CardTitle>Body & Unit Baseline</CardTitle>
              <CardDescription>
                Stored canonically in metric under the hood so you can switch between KG and LB anytime without losing precision.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Athlete Name</label>
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your first name"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold block">
                    Preferred Units
                  </span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                    {(["kg", "lb"] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setWeightUnit(u)}
                        className={`rounded-md py-1.5 text-xs font-bold uppercase cursor-pointer ${
                          weightUnit === u
                            ? "bg-card text-foreground"
                            : "text-muted-foreground"
                        }`}
                      >
                        {u === "kg" ? "KG / CM" : "LB / IN"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold block">
                    Mifflin-St Jeor Formula
                  </span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                    {(["male", "female"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSex(s)}
                        className={`rounded-md py-1.5 text-xs font-bold capitalize cursor-pointer ${
                          sex === s
                            ? "bg-card text-foreground"
                            : "text-muted-foreground"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <NumberStepper
                  label="Age"
                  value={ageYears}
                  onChange={setAgeYears}
                  min={14}
                  max={99}
                  unit="yr"
                />
                <NumberStepper
                  label="Height"
                  value={heightCm}
                  onChange={setHeightCm}
                  min={120}
                  max={230}
                  unit="cm"
                />
                <NumberStepper
                  label="Weight"
                  value={weightKg}
                  onChange={setWeightKg}
                  min={35}
                  max={220}
                  step={0.5}
                  unit="kg"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={() => setStep(2)}>
                  Next: Goal & Fuel
                  <ArrowRight weight="bold" className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {step === 2 ? (
          <Card>
            <CardHeader>
              <CardTitle>Training Phase & Daily Targets</CardTitle>
              <CardDescription>
                Estimated BMR <span className="num font-bold text-foreground">{bmr} kcal</span> · Maintenance TDEE{" "}
                <span className="num font-bold text-foreground">{tdee} kcal</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold block">Primary Phase</span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "cut", title: "Fat Loss Cut", sub: "-15% kcal · High Protein" },
                      { id: "recomp", title: "Body Recomp", sub: "-5% kcal · Lean Mass" },
                      { id: "maintain", title: "Performance Maintain", sub: "100% TDEE · Fuel" },
                      { id: "lean_bulk", title: "Lean Surplus", sub: "+10% kcal · Hypertrophy" },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setGoal(g.id);
                        setOverrides({});
                      }}
                      className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        goal === g.id
                          ? "border-primary bg-primary-soft/50"
                          : "border-border bg-background hover:border-border-strong"
                      }`}
                    >
                      <p className="text-xs font-bold text-foreground">{g.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{g.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold block">Weekly Activity</span>
                <div className="grid grid-cols-5 gap-1 rounded-lg bg-muted p-1">
                  {(
                    [
                      { id: "sedentary", label: "Desk" },
                      { id: "light", label: "1-2x" },
                      { id: "moderate", label: "3-4x" },
                      { id: "active", label: "5-6x" },
                      { id: "athlete", label: "2-a-day" },
                    ] as const
                  ).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setActivityLevel(a.id);
                        setOverrides({});
                      }}
                      className={`rounded-md py-1.5 text-[11px] font-bold cursor-pointer ${
                        activityLevel === a.id
                          ? "bg-card text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <NumberStepper
                  label="Calories"
                  value={calories}
                  onChange={setCalories}
                  step={25}
                  min={1100}
                  max={6000}
                />
                <NumberStepper
                  label="Protein"
                  value={protein}
                  onChange={setProtein}
                  step={5}
                  unit="g"
                />
                <NumberStepper
                  label="Carbs"
                  value={carbs}
                  onChange={setCarbs}
                  step={5}
                  unit="g"
                />
                <NumberStepper
                  label="Fat"
                  value={fat}
                  onChange={setFat}
                  step={2}
                  unit="g"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft weight="bold" className="h-4 w-4" />
                  Back
                </Button>
                <Button onClick={() => setStep(3)}>
                  Next: Recovery & Style
                  <ArrowRight weight="bold" className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {step === 3 ? (
          <Card>
            <CardHeader>
              <CardTitle>Recovery Target & Visual Accent</CardTitle>
              <CardDescription>
                Customize your daily sleep baseline and signature instrument accent.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <NumberStepper
                label="Nightly Sleep Target"
                value={sleepTarget}
                onChange={setSleepTarget}
                min={5}
                max={11}
                step={0.5}
                unit="hrs"
              />

              <div className="space-y-2">
                <span className="text-xs font-semibold block">
                  Athletic Signal Accent
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: "ember", label: "Signal Ember", swatch: "#EA580C" },
                      { id: "lime", label: "Volt Lime", swatch: "#65A30D" },
                      { id: "cobalt", label: "Cobalt Track", swatch: "#2563EB" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAccent(item.id)}
                      className={`flex items-center gap-2 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        accent === item.id
                          ? "border-primary bg-primary-soft/50"
                          : "border-border bg-background"
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <span className="text-xs font-bold">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(2)}>
                  <ArrowLeft weight="bold" className="h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleFinish}>
                  <Check weight="bold" className="h-4 w-4" />
                  Launch Dizzy Fit
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
