import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";

/**
 * Modular Extension Point for Future AI Food-Photo Calorie & Macro Recognition.
 *
 * The database schema (`public.food_logs.entry_source = 'ai_photo'`,
 * `photo_storage_path`, `ai_metadata` JSONB, and private Storage bucket `meal-photos`)
 * is already provisioned so enabling vision requires zero schema changes.
 */
export interface AiDetectedFoodDraft {
  foodName: string;
  estimatedGrams: number;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  confidence: number; // 0..1
}

export async function POST() {
  const enabled = process.env.NEXT_PUBLIC_FEATURE_AI_FOOD_PHOTO === "true";

  if (!enabled) {
    metric("nutrition.ai_photo_analyze", 1, { outcome: "feature_disabled" });
    return NextResponse.json(
      {
        enabled: false,
        message:
          "AI Food Photo analysis is currently disabled by feature flag (NEXT_PUBLIC_FEATURE_AI_FOOD_PHOTO=false) while under study. Plug your chosen vision model into src/app/api/nutrition/analyze-photo/route.ts when ready.",
      },
      { status: 501 }
    );
  }

  return NextResponse.json({
    enabled: true,
    items: [] satisfies AiDetectedFoodDraft[],
  });
}
