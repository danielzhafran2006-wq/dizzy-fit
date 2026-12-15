# Dizzy Fit — Training, Fuel & Readiness OS

A systematic, mobile-first Progressive Web App (PWA) for strength training, calorie & macro nutrition tracking, smoothed body analytics, and explainable daily recovery readiness.

## Aesthetic & Open-Source UI Stack

Designed with a **Crisp Athletic Minimal (Adaptive Light & Dark)** system—avoiding generic AI gradients in favor of warm daylight stone / matte obsidian surfaces, `1px` hairline borders, `tabular-nums` monospaced metrics, and tactile mobile drawers:

- **Framework**: Next.js 16.5 (App Router, React 19, TypeScript Strict)
- **Styling & Primitives**: Tailwind CSS v4 (OKLCH `@theme` tokens) + **shadcn/ui** powered by **Base UI (`@base-ui/react`)**
- **Mobile Drawers**: **Vaul** draggable bottom sheets
- **Icons**: **Phosphor Icons** (`@phosphor-icons/react`)
- **Charts & Visuals**: **Recharts** + Custom Interactive Anterior/Posterior SVG Muscle Map, SVG Calorie Ring, and 12-Week Discipline Matrix
- **State & Offline Resilience**: **Zustand** (live active workout & preferences persistence) + **TanStack Query** + **Serwist (`@serwist/next`)** Service Worker
- **Backend & Cloud Sync**: **Supabase** (PostgreSQL + Auth + Row Level Security + Storage)

## Five Core Pillars

1. **Workout & Training (`/train`, `/train/active`)**: Programmed split templates, 46+ movement library + custom exercises, live set logger with previous-session ghost hints, automatic rest timer with audio/vibration alerts, Olympic barbell plate calculator, and Epley 1RM PR detection.
2. **Nutrition & Calorie Tracking (`/fuel`)**: Mifflin-St Jeor TDEE & macro targets, USDA FoodData Central + Open Food Facts search proxy, in-browser camera barcode scanner (`@zxing/browser`), quick-add macros, hydration tracker, and a pre-wired modular hook for future AI food-photo analysis.
3. **Progress, Body & Analytics (`/progress`)**: MacroFactor-style 7-day EMA smoothed weight trend, tape measurements, interactive SVG muscle volume heatmap, per-lift 1RM progression curves, PR Wall, and private Before/After progress photo slider.
4. **Recovery, Sleep & Daily Wellness (`/recovery`)**: 30-second morning check-in, transparent deterministic **0–100 Dizzy Readiness Score** (40% sleep + 35% recovery + 25% Acute:Chronic Workload Ratio), and daily wellness checklist.
5. **Platform, Integrations & Data Ownership (`/settings`)**: Live KG/LB unit switching, Signal Ember / Volt Lime / Cobalt Track accent themes, full JSON & CSV data export, and Supabase Cloud Sync.

## Local Development

```bash
npm install
npm run dev
```

## Plugging In Future AI Food-Photo Analysis

When you finish studying your preferred vision model:
1. Implement vision inference inside `src/app/api/nutrition/analyze-photo/route.ts` returning `AiDetectedFoodDraft[]`.
2. Set `NEXT_PUBLIC_FEATURE_AI_FOOD_PHOTO=true` in `.env.local` / Vercel Environment Variables.
3. No database migrations are required—`public.food_logs` (`entry_source = 'ai_photo'`, `photo_storage_path`, `ai_metadata`) and private Storage bucket `meal-photos` are already provisioned with Row Level Security.
