"use client";

import * as React from "react";
import { addDays, format, parseISO, subDays } from "date-fns";
import { toast } from "sonner";
import {
  Barcode,
  Camera,
  CaretLeft,
  CaretRight,
  Copy,
  Drop,
  Lightning,
  MagnifyingGlass,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import {
  useFitnessStore,
  type MealSlot,
} from "@/features/platform/fitness-store";
import { usePreferencesStore } from "@/features/platform/use-preferences";
import {
  VERIFIED_STAPLE_FOODS,
  computeMacrosForGrams,
  type FoodCatalogItem,
} from "@/features/nutrition/food-catalog";
import { CalorieMacroSummary } from "@/components/charts/calorie-ring";
import { BarcodeScanner } from "@/features/nutrition/barcode-scanner";
import { todayISO } from "@/lib/utils";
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
import { DrawerSheet } from "@/components/ui/drawer-sheet";
import { NumberStepper } from "@/components/ui/number-stepper";

const MEAL_SLOTS: { id: MealSlot; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snacks", label: "Snacks & Peri-Workout" },
];

export default function FuelPage() {
  const prefs = usePreferencesStore();
  const foodLogs = useFitnessStore((s) => s.foodLogs);
  const customFoods = useFitnessStore((s) => s.customFoods);
  const hydrationLogs = useFitnessStore((s) => s.hydrationLogs);
  const addFoodLog = useFitnessStore((s) => s.addFoodLog);
  const deleteFoodLog = useFitnessStore((s) => s.deleteFoodLog);
  const copyMealFromPreviousDay = useFitnessStore(
    (s) => s.copyMealFromPreviousDay
  );
  const addCustomFood = useFitnessStore((s) => s.addCustomFood);
  const addHydration = useFitnessStore((s) => s.addHydration);
  const resetHydrationForDate = useFitnessStore((s) => s.resetHydrationForDate);

  const [selectedDate, setSelectedDate] = React.useState(() => todayISO());
  const [logSheetOpen, setLogSheetOpen] = React.useState(false);
  const [activeSlot, setActiveSlot] = React.useState<MealSlot>("lunch");
  const [sheetTab, setSheetTab] = React.useState<
    "search" | "barcode" | "quick" | "custom" | "ai_stub"
  >("search");

  // Search state
  const [query, setQuery] = React.useState("");
  const [remoteResults, setRemoteResults] = React.useState<FoodCatalogItem[]>(
    []
  );
  const [searching, setSearching] = React.useState(false);
  const [selectedFood, setSelectedFood] =
    React.useState<FoodCatalogItem | null>(null);
  const [portionGrams, setPortionGrams] = React.useState(150);

  // Quick-add macros state
  const [quickName, setQuickName] = React.useState("");
  const [quickKcal, setQuickKcal] = React.useState(450);
  const [quickP, setQuickP] = React.useState(35);
  const [quickC, setQuickC] = React.useState(45);
  const [quickF, setQuickF] = React.useState(12);

  // Custom food creation state
  const [customName, setCustomName] = React.useState("");
  const [customBrand, setCustomBrand] = React.useState("");
  const [customServingG, setCustomServingG] = React.useState(100);
  const [customKcal100, setCustomKcal100] = React.useState(200);
  const [customP100, setCustomP100] = React.useState(20);
  const [customC100, setCustomC100] = React.useState(20);
  const [customF100, setCustomF100] = React.useState(5);

  // Debounced USDA + Open Food Facts search
  React.useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/nutrition/search?q=${encodeURIComponent(trimmed)}`
        );
        const data = await res.json();
        if (Array.isArray(data?.items)) {
          setRemoteResults(data.items);
        }
      } catch {
        // Fallback to local items seamlessly
      } finally {
        setSearching(false);
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [query]);

  const combinedResults = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const localPool = [...customFoods, ...VERIFIED_STAPLE_FOODS];
    const filteredLocal = q
      ? localPool.filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.brand.toLowerCase().includes(q)
        )
      : localPool;
    if (q.length < 2) return filteredLocal;
    const seen = new Set(filteredLocal.map((i) => i.name.toLowerCase()));
    const extras = remoteResults.filter(
      (r) => !seen.has(r.name.toLowerCase())
    );
    return [...filteredLocal, ...extras];
  }, [customFoods, query, remoteResults]);

  const dayLogs = React.useMemo(
    () => foodLogs.filter((f) => f.loggedDate === selectedDate),
    [foodLogs, selectedDate]
  );

  const totals = React.useMemo(
    () =>
      dayLogs.reduce(
        (acc, item) => ({
          kcal: acc.kcal + item.caloriesKcal,
          p: acc.p + item.proteinG,
          c: acc.c + item.carbsG,
          f: acc.f + item.fatG,
        }),
        { kcal: 0, p: 0, c: 0, f: 0 }
      ),
    [dayLogs]
  );

  const dayWaterMl = React.useMemo(
    () =>
      hydrationLogs
        .filter((h) => h.loggedDate === selectedDate)
        .reduce((acc, h) => acc + h.amountMl, 0),
    [hydrationLogs, selectedDate]
  );

  const openLogForSlot = (slot: MealSlot) => {
    setActiveSlot(slot);
    setSelectedFood(null);
    setSheetTab("search");
    setLogSheetOpen(true);
  };

  const handleConfirmSelectedFood = () => {
    if (!selectedFood) return;
    const macros = computeMacrosForGrams(selectedFood, portionGrams);
    addFoodLog({
      loggedDate: selectedDate,
      mealSlot: activeSlot,
      foodName: selectedFood.name,
      brand: selectedFood.brand,
      grams: portionGrams,
      caloriesKcal: macros.caloriesKcal,
      proteinG: macros.proteinG,
      carbsG: macros.carbsG,
      fatG: macros.fatG,
      entrySource: selectedFood.barcode ? "barcode" : "database",
    });
    toast.success(`Logged ${selectedFood.name} to ${activeSlot}.`);
    setSelectedFood(null);
    setLogSheetOpen(false);
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addFoodLog({
      loggedDate: selectedDate,
      mealSlot: activeSlot,
      foodName: quickName.trim() || "Quick Macro Entry",
      brand: "Quick Add",
      grams: 100,
      caloriesKcal: quickKcal,
      proteinG: quickP,
      carbsG: quickC,
      fatG: quickF,
      entrySource: "manual",
    });
    setQuickName("");
    setLogSheetOpen(false);
    toast.success("Quick macros added.");
  };

  const handleCreateCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const item = addCustomFood({
      name: customName.trim(),
      brand: customBrand.trim() || "Custom Food",
      servingSizeG: customServingG,
      servingLabel: `${customServingG}g`,
      kcalPer100g: customKcal100,
      proteinPer100g: customP100,
      carbsPer100g: customC100,
      fatPer100g: customF100,
    });
    setCustomName("");
    setSelectedFood(item);
    setPortionGrams(item.servingSizeG);
    setSheetTab("search");
    toast.success("Custom food saved — confirm portion to log.");
  };

  const yesterdayStr = format(subDays(parseISO(selectedDate), 1), "yyyy-MM-dd");

  return (
    <div className="space-y-6">
      {/* Header & Date Stepper */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Pillar 02 · Macros, Barcode & Hydration
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl mt-0.5">
            Fuel & Calorie Log
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous day"
            onClick={() =>
              setSelectedDate(
                format(subDays(parseISO(selectedDate), 1), "yyyy-MM-dd")
              )
            }
            className="rounded-lg border border-border bg-card p-2 text-foreground hover:border-border-strong cursor-pointer"
          >
            <CaretLeft weight="bold" className="h-4 w-4" />
          </button>
          <div className="num min-w-36 rounded-lg border border-border bg-card px-3 py-1.5 text-center text-xs font-bold">
            {selectedDate === todayISO()
              ? "Today"
              : format(parseISO(selectedDate), "EEE, dd MMM")}
          </div>
          <button
            type="button"
            aria-label="Next day"
            onClick={() =>
              setSelectedDate(
                format(addDays(parseISO(selectedDate), 1), "yyyy-MM-dd")
              )
            }
            className="rounded-lg border border-border bg-card p-2 text-foreground hover:border-border-strong cursor-pointer"
          >
            <CaretRight weight="bold" className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Daily Calorie & Macro Summary Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daily Energy & Macro Budget</CardTitle>
              <CardDescription>
                Tap the ring to toggle between remaining and consumed calories.
              </CardDescription>
            </div>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => {
                const count = copyMealFromPreviousDay(
                  selectedDate,
                  yesterdayStr
                );
                if (count > 0) {
                  toast.success(`Copied ${count} items from yesterday.`);
                } else {
                  toast.info("No meals logged yesterday to copy.");
                }
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Yesterday
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <CalorieMacroSummary
            consumedKcal={totals.kcal}
            targetKcal={prefs.caloriesTarget}
            proteinG={totals.p}
            proteinTargetG={prefs.proteinTargetG}
            carbsG={totals.c}
            carbsTargetG={prefs.carbsTargetG}
            fatG={totals.f}
            fatTargetG={prefs.fatTargetG}
          />
        </CardContent>
      </Card>

      {/* Hydration Bar */}
      <Card>
        <CardContent className="pt-4 sm:pt-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-macro-water/15 text-macro-water">
                <Drop weight="fill" className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-bold">Hydration</p>
                <p className="num text-xs text-muted-foreground">
                  <strong className="text-foreground">{dayWaterMl} ml</strong> /{" "}
                  {prefs.waterTargetMl} ml target
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[250, 500].map((ml) => (
                <Button
                  key={ml}
                  variant="secondary"
                  size="xs"
                  className="num"
                  onClick={() => {
                    addHydration(selectedDate, ml);
                    toast.success(`+${ml} ml water logged.`);
                  }}
                >
                  +{ml}ml
                </Button>
              ))}
              {dayWaterMl > 0 ? (
                <button
                  type="button"
                  onClick={() => resetHydrationForDate(selectedDate)}
                  className="px-1.5 text-[11px] font-semibold text-muted-foreground hover:text-status-recover cursor-pointer"
                >
                  Reset
                </button>
              ) : null}
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-macro-water transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((dayWaterMl / Math.max(1, prefs.waterTargetMl)) * 100)
                )}%`,
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Meal Timeline */}
      <div className="grid gap-4 sm:grid-cols-2">
        {MEAL_SLOTS.map((slot) => {
          const items = dayLogs.filter((i) => i.mealSlot === slot.id);
          const slotKcal = items.reduce((a, b) => a + b.caloriesKcal, 0);
          const slotProtein = items.reduce((a, b) => a + b.proteinG, 0);

          return (
            <Card key={slot.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{slot.label}</CardTitle>
                    <p className="num text-xs text-muted-foreground mt-0.5">
                      {Math.round(slotKcal)} kcal · {slotProtein.toFixed(1)}g P
                    </p>
                  </div>
                  <Button
                    size="xs"
                    variant="soft"
                    onClick={() => openLogForSlot(slot.id)}
                  >
                    <Plus weight="bold" className="h-3.5 w-3.5" />
                    Add Food
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
                {items.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
                    Nothing logged for {slot.label.toLowerCase()}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-foreground">
                            {item.foodName}
                          </p>
                          <p className="num text-[11px] text-muted-foreground">
                            {item.grams}g · P {item.proteinG}g · C {item.carbsG}g · F{" "}
                            {item.fatG}g
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="num text-xs font-extrabold">
                            {Math.round(item.caloriesKcal)}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteFoodLog(item.id)}
                            aria-label={`Delete ${item.foodName}`}
                            className="text-muted-foreground hover:text-status-recover cursor-pointer"
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* MULTI-MODE FOOD LOGGING DRAWER */}
      <DrawerSheet
        open={logSheetOpen}
        onOpenChange={setLogSheetOpen}
        title={`Log to ${activeSlot.charAt(0).toUpperCase() + activeSlot.slice(1)}`}
        description="Search USDA & Open Food Facts, scan a barcode, or quick-add macros."
      >
        <div className="space-y-4">
          {/* Sheet Mode Switcher */}
          <div className="grid grid-cols-5 gap-1 rounded-lg bg-muted p-1">
            {(
              [
                { id: "search", label: "Search" },
                { id: "barcode", label: "Barcode" },
                { id: "quick", label: "Quick" },
                { id: "custom", label: "Custom" },
                { id: "ai_stub", label: "Photo" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSheetTab(t.id);
                  setSelectedFood(null);
                }}
                className={`rounded-md py-1.5 text-[11px] font-bold cursor-pointer ${
                  sheetTab === t.id
                    ? "bg-card text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Selected Food Portion Confirmation */}
          {selectedFood ? (
            <div className="space-y-4 rounded-xl border border-primary/40 bg-background p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold">{selectedFood.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedFood.brand} · Default {selectedFood.servingLabel}
                  </p>
                </div>
                <Badge variant="primary">{selectedFood.source}</Badge>
              </div>

              <NumberStepper
                label="Portion Weight (grams)"
                value={portionGrams}
                onChange={setPortionGrams}
                step={10}
                min={5}
                max={2000}
                unit="g"
              />

              {(() => {
                const m = computeMacrosForGrams(selectedFood, portionGrams);
                return (
                  <div className="grid grid-cols-4 gap-2 rounded-lg bg-muted p-2.5 text-center">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                        Calories
                      </span>
                      <span className="num text-sm font-extrabold">
                        {m.caloriesKcal}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-macro-protein block">
                        Protein
                      </span>
                      <span className="num text-sm font-extrabold">
                        {m.proteinG}g
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-macro-carbs block">
                        Carbs
                      </span>
                      <span className="num text-sm font-extrabold">
                        {m.carbsG}g
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-macro-fat block">
                        Fat
                      </span>
                      <span className="num text-sm font-extrabold">
                        {m.fatG}g
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setSelectedFood(null)}
                >
                  Back
                </Button>
                <Button className="flex-1" onClick={handleConfirmSelectedFood}>
                  Confirm & Log
                </Button>
              </div>
            </div>
          ) : null}

          {/* TAB: DATABASE SEARCH */}
          {!selectedFood && sheetTab === "search" ? (
            <div className="space-y-3">
              <div className="relative">
                <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search chicken, oats, rice, yogurt, brand..."
                  className="pl-9"
                />
              </div>
              {searching ? (
                <p className="text-[11px] text-muted-foreground">
                  Searching USDA & Open Food Facts...
                </p>
              ) : null}

              <div className="max-h-72 space-y-1.5 overflow-y-auto">
                {combinedResults.map((item) => {
                  const defaultMacros = computeMacrosForGrams(
                    item,
                    item.servingSizeG
                  );
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedFood(item);
                        setPortionGrams(item.servingSizeG);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-left hover:border-primary transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-foreground">
                          {item.name}
                        </p>
                        <p className="num text-[11px] text-muted-foreground">
                          {item.servingLabel} · P {defaultMacros.proteinG}g · C{" "}
                          {defaultMacros.carbsG}g · F {defaultMacros.fatG}g
                        </p>
                      </div>
                      <span className="num shrink-0 text-xs font-extrabold">
                        {defaultMacros.caloriesKcal} kcal
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* TAB: BARCODE SCANNER */}
          {!selectedFood && sheetTab === "barcode" ? (
            <BarcodeScanner
              onFound={(item) => {
                setSelectedFood(item);
                setPortionGrams(item.servingSizeG);
              }}
            />
          ) : null}

          {/* TAB: QUICK ADD MACROS */}
          {!selectedFood && sheetTab === "quick" ? (
            <form onSubmit={handleQuickAdd} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Meal Label</label>
                <Input
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="e.g. Post-workout Poke Bowl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <NumberStepper
                  label="Calories"
                  value={quickKcal}
                  onChange={setQuickKcal}
                  step={25}
                  max={4000}
                  unit="kcal"
                />
                <NumberStepper
                  label="Protein"
                  value={quickP}
                  onChange={setQuickP}
                  step={2}
                  unit="g"
                />
                <NumberStepper
                  label="Carbs"
                  value={quickC}
                  onChange={setQuickC}
                  step={5}
                  unit="g"
                />
                <NumberStepper
                  label="Fat"
                  value={quickF}
                  onChange={setQuickF}
                  step={2}
                  unit="g"
                />
              </div>
              <Button type="submit" className="w-full">
                <Lightning weight="fill" className="h-4 w-4" />
                Log Quick Macros
              </Button>
            </form>
          ) : null}

          {/* TAB: CREATE CUSTOM FOOD */}
          {!selectedFood && sheetTab === "custom" ? (
            <form onSubmit={handleCreateCustomFood} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Food Name</label>
                  <Input
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Homemade Granola"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Brand / Note</label>
                  <Input
                    value={customBrand}
                    onChange={(e) => setCustomBrand(e.target.value)}
                    placeholder="Kitchen Prep"
                  />
                </div>
              </div>
              <NumberStepper
                label="Default Serving Weight"
                value={customServingG}
                onChange={setCustomServingG}
                step={10}
                unit="g"
              />
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Nutrition Values Per 100g:
              </p>
              <div className="grid grid-cols-2 gap-3">
                <NumberStepper
                  label="kcal / 100g"
                  value={customKcal100}
                  onChange={setCustomKcal100}
                  step={10}
                />
                <NumberStepper
                  label="Protein / 100g"
                  value={customP100}
                  onChange={setCustomP100}
                  unit="g"
                />
                <NumberStepper
                  label="Carbs / 100g"
                  value={customC100}
                  onChange={setCustomC100}
                  unit="g"
                />
                <NumberStepper
                  label="Fat / 100g"
                  value={customF100}
                  onChange={setCustomF100}
                  unit="g"
                />
              </div>
              <Button type="submit" className="w-full">
                Save to My Foods
              </Button>
            </form>
          ) : null}

          {/* TAB: MODULAR FUTURE AI FOOD-PHOTO HOOK */}
          {!selectedFood && sheetTab === "ai_stub" ? (
            <div className="rounded-xl border border-border bg-background p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <Camera weight="fill" className="h-4 w-4 text-primary" />
                  Photo Macro Analyzer Slot
                </span>
                <Badge variant="outline">Modular Extension</Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                This architecture slot is pre-wired to{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
                  POST /api/nutrition/analyze-photo
                </code>
                , private Supabase Storage bucket{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
                  meal-photos
                </code>
                , and{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
                  food_logs.ai_metadata
                </code>
                . When you finish studying your vision model, flip{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
                  NEXT_PUBLIC_FEATURE_AI_FOOD_PHOTO=true
                </code>{" "}
                to populate editable food drafts right into this sheet.
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSheetTab("barcode")}
                >
                  <Barcode className="h-3.5 w-3.5" />
                  Use Barcode Scanner Now
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </DrawerSheet>
    </div>
  );
}
