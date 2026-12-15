import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  VERIFIED_STAPLE_FOODS,
  type FoodCatalogItem,
} from "@/features/nutrition/food-catalog";

interface OpenFoodFactsProduct {
  code?: string;
  product_name?: string;
  brands?: string;
  serving_quantity?: number | string;
  nutriments?: {
    "energy-kcal_100g"?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
}

export async function GET(request: Request) {
  const startedAt = performance.now();
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (!q) {
    return NextResponse.json({ items: VERIFIED_STAPLE_FOODS.slice(0, 15) });
  }

  const lower = q.toLowerCase();
  const localMatches = VERIFIED_STAPLE_FOODS.filter(
    (item) =>
      item.name.toLowerCase().includes(lower) ||
      item.brand.toLowerCase().includes(lower)
  );

  try {
    const offUrl = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
      q
    )}&search_simple=1&action=process&json=1&page_size=10`;

    const usdaKey = process.env.USDA_FDC_API_KEY || "DEMO_KEY";
    const usdaUrl = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(
      usdaKey
    )}&query=${encodeURIComponent(q)}&pageSize=8`;

    const [offSettled, usdaSettled] = await Promise.allSettled([
      fetch(offUrl, { signal: AbortSignal.timeout(4000) }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(usdaUrl, { signal: AbortSignal.timeout(4000) }).then((r) =>
        r.ok ? r.json() : null
      ),
    ]);

    const externalItems: FoodCatalogItem[] = [];

    if (usdaSettled.status === "fulfilled" && usdaSettled.value?.foods) {
      for (const f of usdaSettled.value.foods.slice(0, 6)) {
        const nutrients: { nutrientName?: string; value?: number }[] =
          f.foodNutrients ?? [];
        const findN = (needle: string) =>
          nutrients.find((n) =>
            (n.nutrientName ?? "").toLowerCase().includes(needle)
          )?.value ?? 0;

        const kcal = Math.round(findN("energy"));
        if (!f.description || kcal <= 0) continue;

        externalItems.push({
          id: `usda-${f.fdcId}`,
          name: f.description,
          brand: f.brandOwner || "USDA FoodData Central",
          servingSizeG: Number(f.servingSize) || 100,
          servingLabel: f.servingSize
            ? `${Math.round(Number(f.servingSize))}g`
            : "100g",
          kcalPer100g: kcal,
          proteinPer100g: Number(findN("protein").toFixed(1)),
          carbsPer100g: Number(findN("carbohydrate").toFixed(1)),
          fatPer100g: Number(findN("total lipid").toFixed(1)),
          source: "usda",
        });
      }
    }

    if (offSettled.status === "fulfilled" && offSettled.value?.products) {
      for (const p of offSettled.value.products as OpenFoodFactsProduct[]) {
        const kcal = p.nutriments?.["energy-kcal_100g"];
        if (!p.product_name || typeof kcal !== "number") continue;
        const servingG = Number(p.serving_quantity) || 100;
        externalItems.push({
          id: `off-${p.code || Math.random().toString(36).slice(2, 8)}`,
          name: p.product_name,
          brand: p.brands || "Open Food Facts",
          barcode: p.code,
          servingSizeG: servingG,
          servingLabel: `${Math.round(servingG)}g`,
          kcalPer100g: Math.round(kcal),
          proteinPer100g: Number((p.nutriments?.proteins_100g ?? 0).toFixed(1)),
          carbsPer100g: Number(
            (p.nutriments?.carbohydrates_100g ?? 0).toFixed(1)
          ),
          fatPer100g: Number((p.nutriments?.fat_100g ?? 0).toFixed(1)),
          source: "openfoodfacts",
        });
      }
    }

    metric("nutrition.food_search", 1, { outcome: "success" });
    return NextResponse.json({
      items: [...localMatches, ...externalItems].slice(0, 20),
    });
  } catch {
    metric("nutrition.food_search", 1, { outcome: "fallback_local" });
    return NextResponse.json({ items: localMatches });
  } finally {
    metric("nutrition.food_search.duration_ms", performance.now() - startedAt);
  }
}
