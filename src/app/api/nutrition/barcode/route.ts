import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  VERIFIED_STAPLE_FOODS,
  type FoodCatalogItem,
} from "@/features/nutrition/food-catalog";

export async function GET(request: Request) {
  const startedAt = performance.now();
  const { searchParams } = new URL(request.url);
  const code = (searchParams.get("code") ?? "").trim();

  if (!code) {
    return NextResponse.json(
      { error: "Missing barcode parameter" },
      { status: 400 }
    );
  }

  const localHit = VERIFIED_STAPLE_FOODS.find((f) => f.barcode === code);
  if (localHit) {
    metric("nutrition.barcode_lookup", 1, { outcome: "hit_local" });
    return NextResponse.json({ item: localHit });
  }

  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(
        code
      )}.json`,
      { signal: AbortSignal.timeout(4500) }
    );
    if (!res.ok) {
      metric("nutrition.barcode_lookup", 1, { outcome: "not_found" });
      return NextResponse.json({ item: null }, { status: 404 });
    }
    const data = await res.json();
    const p = data?.product;
    if (!p || !p.product_name) {
      metric("nutrition.barcode_lookup", 1, { outcome: "not_found" });
      return NextResponse.json({ item: null }, { status: 404 });
    }

    const servingG = Number(p.serving_quantity) || 100;
    const item: FoodCatalogItem = {
      id: `off-${code}`,
      name: p.product_name,
      brand: p.brands || "Open Food Facts",
      barcode: code,
      servingSizeG: servingG,
      servingLabel: `${Math.round(servingG)}g`,
      kcalPer100g: Math.round(p.nutriments?.["energy-kcal_100g"] ?? 0),
      proteinPer100g: Number((p.nutriments?.proteins_100g ?? 0).toFixed(1)),
      carbsPer100g: Number((p.nutriments?.carbohydrates_100g ?? 0).toFixed(1)),
      fatPer100g: Number((p.nutriments?.fat_100g ?? 0).toFixed(1)),
      source: "openfoodfacts",
    };

    metric("nutrition.barcode_lookup", 1, { outcome: "hit_off" });
    return NextResponse.json({ item });
  } catch {
    metric("nutrition.barcode_lookup", 1, { outcome: "error" });
    return NextResponse.json(
      { error: "Barcode lookup service temporarily unreachable" },
      { status: 502 }
    );
  } finally {
    metric(
      "nutrition.barcode_lookup.duration_ms",
      performance.now() - startedAt
    );
  }
}
