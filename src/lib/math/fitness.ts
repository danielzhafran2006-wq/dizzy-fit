export type WeightUnit = "kg" | "lb";
export type LengthUnit = "cm" | "in";
export type BiologicalSex = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "athlete";
export type FitnessGoal = "cut" | "recomp" | "maintain" | "lean_bulk";

const KG_TO_LB = 2.2046226218;
const CM_TO_IN = 0.3937007874;
const ML_TO_OZ = 0.0338140227;

export function kgToLb(kg: number): number {
  return Number((kg * KG_TO_LB).toFixed(1));
}

export function lbToKg(lb: number): number {
  return Number((lb / KG_TO_LB).toFixed(2));
}

export function cmToIn(cm: number): number {
  return Number((cm * CM_TO_IN).toFixed(1));
}

export function inToCm(inches: number): number {
  return Number((inches / CM_TO_IN).toFixed(1));
}

export function mlToOz(ml: number): number {
  return Number((ml * ML_TO_OZ).toFixed(1));
}

export function displayWeight(weightKg: number, unit: WeightUnit): number {
  return unit === "lb" ? kgToLb(weightKg) : Number(weightKg.toFixed(1));
}

export function toCanonicalKg(value: number, unit: WeightUnit): number {
  return unit === "lb" ? lbToKg(value) : Number(value.toFixed(2));
}

/**
 * Estimates 1-Rep Max using Epley for 2–10 reps and Brzycki-damped scaling above 10 reps.
 */
export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Number(weightKg.toFixed(1));
  const cappedReps = Math.min(reps, 20);
  if (cappedReps <= 10) {
    return Number((weightKg * (1 + cappedReps / 30)).toFixed(1));
  }
  // Smooth blend above 10 reps so high-rep sets do not overestimate 1RM
  const epleyAt10 = weightKg * (1 + 10 / 30);
  const extraFactor = 1 + (cappedReps - 10) * 0.018;
  return Number((epleyAt10 * extraFactor).toFixed(1));
}

export interface PlateCount {
  plate: number;
  countPerSide: number;
}

export interface PlateBreakdown {
  barWeight: number;
  unit: WeightUnit;
  platesPerSide: PlateCount[];
  achievedWeight: number;
  remainder: number;
}

export function calculatePlateBreakdown(
  targetWeight: number,
  unit: WeightUnit,
  customBarWeight?: number
): PlateBreakdown {
  const barWeight = customBarWeight ?? (unit === "kg" ? 20 : 45);
  const availablePlates =
    unit === "kg" ? [25, 20, 15, 10, 5, 2.5, 1.25] : [45, 35, 25, 10, 5, 2.5];

  if (targetWeight <= barWeight) {
    return {
      barWeight,
      unit,
      platesPerSide: [],
      achievedWeight: barWeight,
      remainder: Math.max(0, Number((targetWeight - barWeight).toFixed(2))),
    };
  }

  let remainingPerSide = (targetWeight - barWeight) / 2;
  const platesPerSide: PlateCount[] = [];

  for (const plate of availablePlates) {
    const count = Math.floor((remainingPerSide + 1e-6) / plate);
    if (count > 0) {
      platesPerSide.push({ plate, countPerSide: count });
      remainingPerSide -= count * plate;
    }
  }

  const loadedPerSide = platesPerSide.reduce((acc, p) => acc + p.plate * p.countPerSide, 0);
  const achievedWeight = Number((barWeight + loadedPerSide * 2).toFixed(2));
  const remainder = Number(Math.max(0, targetWeight - achievedWeight).toFixed(2));

  return {
    barWeight,
    unit,
    platesPerSide,
    achievedWeight,
    remainder,
  };
}

export interface BmrInput {
  sex: BiologicalSex;
  weightKg: number;
  heightCm: number;
  ageYears: number;
}

export function calculateBmrMifflinStJeor({
  sex,
  weightKg,
  heightCm,
  ageYears,
}: BmrInput): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
  const sexOffset = sex === "male" ? 5 : -161;
  return Math.round(Math.max(900, base + sexOffset));
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

export function calculateTdee(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export interface MacroTargets {
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
}

export function calculateMacroTargets(params: {
  weightKg: number;
  tdee: number;
  goal: FitnessGoal;
}): MacroTargets {
  const { weightKg, tdee, goal } = params;

  const goalMultipliers: Record<FitnessGoal, number> = {
    cut: 0.85,
    recomp: 0.95,
    maintain: 1.0,
    lean_bulk: 1.1,
  };

  const proteinPerKg: Record<FitnessGoal, number> = {
    cut: 2.1,
    recomp: 2.1,
    maintain: 1.8,
    lean_bulk: 1.8,
  };

  const fatCalorieShare: Record<FitnessGoal, number> = {
    cut: 0.25,
    recomp: 0.26,
    maintain: 0.28,
    lean_bulk: 0.25,
  };

  const caloriesKcal = Math.max(1200, Math.round((tdee * goalMultipliers[goal]) / 10) * 10);
  const proteinG = Math.round(weightKg * proteinPerKg[goal]);
  const fatG = Math.max(40, Math.round((caloriesKcal * fatCalorieShare[goal]) / 9));
  const remainingKcal = Math.max(200, caloriesKcal - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingKcal / 4);
  const waterMl = Math.round((weightKg * 35) / 100) * 100;

  return {
    caloriesKcal,
    proteinG,
    carbsG,
    fatG,
    waterMl: Math.max(2000, waterMl),
  };
}

export interface WeightPoint {
  date: string; // YYYY-MM-DD
  weightKg: number;
}

export interface SmoothedWeightPoint extends WeightPoint {
  trendWeightKg: number;
}

/**
 * Computes an Exponential Moving Average (EMA) trend curve (MacroFactor style)
 * so daily water/sodium noise does not obscure real body-mass change.
 */
export function calculateEmaWeightTrend(
  entries: WeightPoint[],
  periodDays = 7
): { points: SmoothedWeightPoint[]; weeklyDeltaKg: number } {
  if (entries.length === 0) return { points: [], weeklyDeltaKg: 0 };

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const alpha = 2 / (periodDays + 1);

  let ema = sorted[0].weightKg;
  const points: SmoothedWeightPoint[] = sorted.map((entry, idx) => {
    ema = idx === 0 ? entry.weightKg : entry.weightKg * alpha + ema * (1 - alpha);
    return {
      date: entry.date,
      weightKg: Number(entry.weightKg.toFixed(2)),
      trendWeightKg: Number(ema.toFixed(2)),
    };
  });

  if (points.length < 2) {
    return { points, weeklyDeltaKg: 0 };
  }

  const latest = points[points.length - 1];
  const compareIdx = Math.max(0, points.length - 1 - Math.min(7, points.length - 1));
  const earlier = points[compareIdx];
  const daysSpan = Math.max(
    1,
    (new Date(latest.date).getTime() - new Date(earlier.date).getTime()) / (1000 * 60 * 60 * 24)
  );
  const weeklyDeltaKg = Number(
    (((latest.trendWeightKg - earlier.trendWeightKg) / daysSpan) * 7).toFixed(2)
  );

  return { points, weeklyDeltaKg };
}

export interface ReadinessInput {
  sleepHours: number;
  sleepTargetHours?: number;
  sleepQuality: number; // 1..5
  energyLevel: number; // 1..5
  sorenessLevel: number; // 1..5 (1 = fresh, 5 = very sore)
  stressLevel: number; // 1..5 (1 = calm, 5 = high stress)
  acuteVolume7dKg?: number;
  chronicWeeklyBaseline28dKg?: number;
}

export interface ReadinessResult {
  totalScore: number;
  band: "optimal" | "moderate" | "recover";
  headline: string;
  guidance: string;
  breakdown: {
    sleepScore: number; // 0..100
    recoveryScore: number; // 0..100
    loadScore: number; // 0..100
    acwr: number;
  };
}

/**
 * Transparent, deterministic Dizzy Readiness Score (0–100):
 * - 40% Sleep (duration vs personal target + subjective quality)
 * - 35% Subjective Recovery (energy + inverted soreness + inverted stress)
 * - 25% Training Load Balance (Acute:Chronic Workload Ratio sweet spot 0.8–1.3)
 */
export function calculateReadinessScore(input: ReadinessInput): ReadinessResult {
  const targetSleep = input.sleepTargetHours ?? 8;
  const durationRatio = Math.min(1.08, Math.max(0, input.sleepHours / targetSleep));
  const durationComponent = Math.min(100, durationRatio * 100);
  const qualityComponent = ((Math.min(5, Math.max(1, input.sleepQuality)) - 1) / 4) * 100;
  const sleepScore = Math.round(durationComponent * 0.65 + qualityComponent * 0.35);

  const energyNorm = ((Math.min(5, Math.max(1, input.energyLevel)) - 1) / 4) * 100;
  const sorenessFreshNorm = ((5 - Math.min(5, Math.max(1, input.sorenessLevel))) / 4) * 100;
  const stressCalmNorm = ((5 - Math.min(5, Math.max(1, input.stressLevel))) / 4) * 100;
  const recoveryScore = Math.round(
    energyNorm * 0.4 + sorenessFreshNorm * 0.35 + stressCalmNorm * 0.25
  );

  let acwr = 1.0;
  let loadScore = 85;
  const acute = input.acuteVolume7dKg ?? 0;
  const chronic = input.chronicWeeklyBaseline28dKg ?? 0;

  if (chronic > 0 && acute > 0) {
    acwr = Number((acute / chronic).toFixed(2));
    if (acwr >= 0.8 && acwr <= 1.25) {
      loadScore = 95;
    } else if (acwr > 1.25 && acwr <= 1.5) {
      loadScore = Math.round(95 - ((acwr - 1.25) / 0.25) * 35);
    } else if (acwr > 1.5) {
      loadScore = Math.max(30, Math.round(60 - (acwr - 1.5) * 40));
    } else {
      // Detraining or light recovery week (< 0.8) — well rested physically
      loadScore = 88;
    }
  }

  const totalScore = Math.min(
    100,
    Math.max(0, Math.round(sleepScore * 0.4 + recoveryScore * 0.35 + loadScore * 0.25))
  );

  if (totalScore >= 78) {
    return {
      totalScore,
      band: "optimal",
      headline: "Primed to Push",
      guidance: "Sleep and recovery signals are strong. Good day for top sets or progressive overload.",
      breakdown: { sleepScore, recoveryScore, loadScore, acwr },
    };
  }

  if (totalScore >= 55) {
    return {
      totalScore,
      band: "moderate",
      headline: "Train as Planned",
      guidance: "Solid baseline readiness. Stick to programmed RPE and keep rest intervals disciplined.",
      breakdown: { sleepScore, recoveryScore, loadScore, acwr },
    };
  }

  return {
    totalScore,
    band: "recover",
    headline: "Prioritize Recovery",
    guidance: "Fatigue or sleep debt is elevated. Consider reducing volume 20–30%, zone-2 cardio, or mobility.",
    breakdown: { sleepScore, recoveryScore, loadScore, acwr },
  };
}
