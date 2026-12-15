import { describe, expect, it } from "vitest";
import {
  calculateBmrMifflinStJeor,
  calculateEmaWeightTrend,
  calculateMacroTargets,
  calculatePlateBreakdown,
  calculateReadinessScore,
  calculateTdee,
  estimateOneRepMax,
  kgToLb,
  lbToKg,
} from "@/lib/math/fitness";

describe("Dizzy Fit Domain Math Engine", () => {
  it("converts kg and lb accurately round-trip", () => {
    const lb = kgToLb(100);
    expect(lb).toBeCloseTo(220.5, 1);
    expect(lbToKg(220.46)).toBeCloseTo(100, 1);
  });

  it("estimates 1RM accurately with Epley for standard rep ranges", () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
    expect(estimateOneRepMax(100, 5)).toBeCloseTo(116.7, 1);
    expect(estimateOneRepMax(80, 8)).toBeCloseTo(101.3, 1);
    expect(estimateOneRepMax(0, 8)).toBe(0);
  });

  it("calculates Olympic plate breakdown per side cleanly", () => {
    const res = calculatePlateBreakdown(100, "kg");
    expect(res.barWeight).toBe(20);
    expect(res.achievedWeight).toBe(100);
    expect(res.remainder).toBe(0);
    expect(res.platesPerSide).toEqual([
      { plate: 25, countPerSide: 1 },
      { plate: 15, countPerSide: 1 },
    ]);
  });

  it("computes Mifflin-St Jeor BMR, TDEE, and macro targets", () => {
    const bmr = calculateBmrMifflinStJeor({
      sex: "male",
      weightKg: 78,
      heightCm: 178,
      ageYears: 26,
    });
    expect(bmr).toBe(1768);
    const tdee = calculateTdee(bmr, "moderate");
    expect(tdee).toBe(2740);

    const cutMacros = calculateMacroTargets({
      weightKg: 78,
      tdee,
      goal: "cut",
    });
    expect(cutMacros.caloriesKcal).toBeLessThan(tdee);
    expect(cutMacros.proteinG).toBeGreaterThanOrEqual(155);
    expect(cutMacros.waterMl).toBeGreaterThanOrEqual(2500);
  });

  it("smooths noisy daily weigh-ins via 7-day EMA trend", () => {
    const { points, weeklyDeltaKg } = calculateEmaWeightTrend([
      { date: "2026-12-01", weightKg: 80.0 },
      { date: "2026-12-02", weightKg: 80.6 }, // sodium spike
      { date: "2026-12-03", weightKg: 79.8 },
      { date: "2026-12-04", weightKg: 79.6 },
      { date: "2026-12-05", weightKg: 79.5 },
      { date: "2026-12-06", weightKg: 79.4 },
      { date: "2026-12-07", weightKg: 79.3 },
      { date: "2026-12-08", weightKg: 79.2 },
    ]);
    expect(points).toHaveLength(8);
    // Day 2 EMA should dampen the +0.6kg water spike
    expect(points[1].trendWeightKg).toBeLessThan(80.3);
    expect(weeklyDeltaKg).toBeLessThan(0);
  });

  it("computes transparent Readiness Score across optimal and fatigued states", () => {
    const high = calculateReadinessScore({
      sleepHours: 8,
      sleepQuality: 5,
      energyLevel: 4,
      sorenessLevel: 2,
      stressLevel: 1,
      acuteVolume7dKg: 18000,
      chronicWeeklyBaseline28dKg: 17500,
    });
    expect(high.totalScore).toBeGreaterThanOrEqual(80);
    expect(high.band).toBe("optimal");

    const fatigued = calculateReadinessScore({
      sleepHours: 4.5,
      sleepQuality: 2,
      energyLevel: 2,
      sorenessLevel: 5,
      stressLevel: 4,
      acuteVolume7dKg: 30000,
      chronicWeeklyBaseline28dKg: 16000,
    });
    expect(fatigued.totalScore).toBeLessThan(55);
    expect(fatigued.band).toBe("recover");
  });
});
