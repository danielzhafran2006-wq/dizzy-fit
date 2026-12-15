"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Camera,
  CloudCheck,
  DownloadSimple,
  Palette,
  PlugsConnected,
  SignOut,
  Sliders,
  Trash,
} from "@phosphor-icons/react";
import {
  usePreferencesStore,
  type BrandAccent,
} from "@/features/platform/use-preferences";
import { useFitnessStore } from "@/features/platform/fitness-store";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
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
import { NumberStepper } from "@/components/ui/number-stepper";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const prefs = usePreferencesStore();
  const fitness = useFitnessStore();

  const [name, setName] = React.useState(prefs.displayName);
  const [kcal, setKcal] = React.useState(prefs.caloriesTarget);
  const [protein, setProtein] = React.useState(prefs.proteinTargetG);
  const [carbs, setCarbs] = React.useState(prefs.carbsTargetG);
  const [fat, setFat] = React.useState(prefs.fatTargetG);
  const [water, setWater] = React.useState(prefs.waterTargetMl);

  const handleSaveTargets = async (e: React.FormEvent) => {
    e.preventDefault();
    prefs.setPreferences({
      displayName: name.trim() || "Athlete",
      caloriesTarget: kcal,
      proteinTargetG: protein,
      carbsTargetG: carbs,
      fatTargetG: fat,
      waterTargetMl: water,
    });

    const supabase = createSupabaseBrowserClient();
    if (fitness.userId && supabase) {
      await Promise.all([
        supabase
          .from("profiles")
          .update({
            display_name: name.trim() || "Athlete",
            unit_weight: prefs.weightUnit,
            unit_length: prefs.lengthUnit,
            brand_accent: prefs.accent,
          })
          .eq("id", fitness.userId),
        supabase.from("nutrition_targets").upsert(
          {
            user_id: fitness.userId,
            calories_kcal: kcal,
            protein_g: protein,
            carbs_g: carbs,
            fat_g: fat,
            water_ml: water,
          },
          { onConflict: "user_id" }
        ),
      ]);
    }

    toast.success("Preferences and macro targets saved.");
  };

  const handleDownloadJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "Dizzy Fit",
      preferences: {
        displayName: prefs.displayName,
        weightUnit: prefs.weightUnit,
        lengthUnit: prefs.lengthUnit,
        caloriesTarget: prefs.caloriesTarget,
        proteinTargetG: prefs.proteinTargetG,
        carbsTargetG: prefs.carbsTargetG,
        fatTargetG: prefs.fatTargetG,
      },
      routines: fitness.routines,
      workoutHistory: fitness.workoutHistory,
      foodLogs: fitness.foodLogs,
      hydrationLogs: fitness.hydrationLogs,
      bodyMetrics: fitness.bodyMetrics,
      recoveryCheckins: fitness.recoveryCheckins,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dizzyfit-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Full JSON backup downloaded.");
  };

  const handleDownloadWorkoutsCsv = () => {
    const rows = [
      [
        "date",
        "session_title",
        "duration_sec",
        "exercise",
        "muscle",
        "set_number",
        "set_type",
        "weight_kg",
        "reps",
        "est_1rm_kg",
      ].join(","),
    ];

    for (const w of fitness.workoutHistory) {
      for (const ex of w.exercises) {
        for (const s of ex.sets) {
          rows.push(
            [
              w.completedAt.slice(0, 10),
              `"${w.title.replace(/"/g, '""')}"`,
              w.durationSec,
              `"${ex.name.replace(/"/g, '""')}"`,
              ex.primaryMuscle,
              s.setNumber,
              s.setType,
              s.weightKg,
              s.reps,
              s.estimated1RmKg,
            ].join(",")
          );
        }
      }
    }

    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dizzyfit-workouts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Workout CSV exported.");
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    fitness.setAuthUser(null, null);
    toast.success("Signed out of cloud sync.");
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
          Pillar 05 · Platform, Integrations & Data Ownership
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl mt-0.5">
          Settings & Platform
        </h1>
      </div>

      {/* Cloud Account Status */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CloudCheck weight="fill" className="h-4.5 w-4.5 text-primary" />
                Supabase Cloud Sync
              </CardTitle>
              <CardDescription>
                PostgreSQL + Row Level Security (`ap-southeast-1` Singapore).
              </CardDescription>
            </div>
            {fitness.userEmail ? (
              <div className="flex items-center gap-2">
                <Badge variant="optimal">{fitness.userEmail}</Badge>
                <Button variant="outline" size="xs" onClick={handleSignOut}>
                  <SignOut className="h-3.5 w-3.5" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button size="sm">Sign In / Create Cloud Account</Button>
              </Link>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Appearance, Units & Brand Accent */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette weight="fill" className="h-4.5 w-4.5 text-primary" />
            Units & Crisp Athletic Minimal Theme
          </CardTitle>
          <CardDescription>
            Switch metric/imperial units, light/dark canvas, and signature instrument accent live.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="text-xs font-bold block">Measurement System</span>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-muted p-1">
                {(
                  [
                    { w: "kg", l: "cm", label: "Metric (KG / CM)" },
                    { w: "lb", l: "in", label: "Imperial (LB / IN)" },
                  ] as const
                ).map((u) => (
                  <button
                    key={u.w}
                    type="button"
                    onClick={() =>
                      prefs.setPreferences({
                        weightUnit: u.w,
                        lengthUnit: u.l,
                      })
                    }
                    className={`rounded-md py-2 text-xs font-bold cursor-pointer ${
                      prefs.weightUnit === u.w
                        ? "bg-card text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold block">Surface Appearance</span>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-muted p-1">
                {(["light", "dark", "system"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTheme(m)}
                    className={`rounded-md py-2 text-xs font-bold capitalize cursor-pointer ${
                      theme === m
                        ? "bg-card text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold block">Signature Brand Accent</span>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "ember", label: "Signal Ember", hex: "#EA580C" },
                  { id: "lime", label: "Volt Lime", hex: "#65A30D" },
                  { id: "cobalt", label: "Cobalt Track", hex: "#2563EB" },
                ] as { id: BrandAccent; label: string; hex: string }[]
              ).map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => prefs.setPreferences({ accent: acc.id })}
                  className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-bold cursor-pointer ${
                    prefs.accent === acc.id
                      ? "border-primary bg-primary-soft/50"
                      : "border-border bg-background"
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full"
                    style={{ backgroundColor: acc.hex }}
                  />
                  <span>{acc.label}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile & Daily Targets */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sliders weight="fill" className="h-4.5 w-4.5 text-primary" />
                Daily Calorie, Macro & Hydration Targets
              </CardTitle>
              <CardDescription>
                Override manually below or re-run the Mifflin-St Jeor wizard.
              </CardDescription>
            </div>
            <Link href="/onboarding">
              <Button variant="outline" size="xs">
                Recalibrate TDEE Wizard
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveTargets} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Display Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <NumberStepper
                label="Calories"
                value={kcal}
                onChange={setKcal}
                step={25}
                min={1000}
                max={7000}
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
              <NumberStepper
                label="Hydration"
                value={water}
                onChange={setWater}
                step={100}
                unit="ml"
              />
            </div>

            <Button type="submit">Save Profile & Targets</Button>
          </form>
        </CardContent>
      </Card>

      {/* Integrations & Future AI Vision Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlugsConnected weight="fill" className="h-4.5 w-4.5 text-primary" />
            Integrations & Modular Extensions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {[
            {
              name: "USDA FoodData Central & Open Food Facts",
              desc: "Live whole-food & global packaged barcode nutrition proxy.",
              status: "Active",
              variant: "optimal" as const,
            },
            {
              name: "Browser Camera Barcode Scanner (@zxing/browser)",
              desc: "In-app EAN-13 / UPC scanning inside the Fuel drawer.",
              status: "Active",
              variant: "optimal" as const,
            },
            {
              name: "AI Food Photo Calorie & Macro Analyzer",
              desc: "Pre-wired endpoint (/api/nutrition/analyze-photo), meal-photos bucket & JSONB schema ready for your vision model study.",
              status: "Feature Flag Off",
              variant: "neutral" as const,
              icon: Camera,
            },
            {
              name: "Wearables & Native Health Bridge",
              desc: "Ready for Strava/Oura OAuth or Capacitor wrapper for Apple HealthKit & Google Health Connect.",
              status: "Phase 2 Adapter",
              variant: "outline" as const,
            },
          ].map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
            >
              <div>
                <p className="text-xs font-bold text-foreground">{item.name}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {item.desc}
                </p>
              </div>
              <Badge variant={item.variant}>{item.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Data Export & Reset */}
      <Card>
        <CardHeader>
          <CardTitle>Data Portability & Reset</CardTitle>
          <CardDescription>
            You own your training and health records—export anytime in open JSON or CSV formats.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleDownloadJson}>
              <DownloadSimple weight="bold" className="h-4 w-4" />
              Export Full Backup (JSON)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadWorkoutsCsv}
            >
              <DownloadSimple weight="bold" className="h-4 w-4" />
              Export Workouts (CSV)
            </Button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="text-status-recover hover:text-status-recover"
            onClick={() => {
              fitness.resetToCleanSlate();
              toast.info("Sample logs cleared — ready for Day 1 entries.");
            }}
          >
            <Trash className="h-4 w-4" />
            Clear Sample Logs (Start Blank)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
