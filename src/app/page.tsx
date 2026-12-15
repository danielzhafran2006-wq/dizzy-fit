import Link from "next/link";
import {
  ArrowRight,
  Barbell,
  BowlFood,
  ChartLineUp,
  Heartbeat,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background font-black text-xs tracking-tighter">
            DF
          </div>
          <span className="text-sm font-extrabold tracking-tight">DIZZY FIT</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            Cloud Sign In
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-92 transition-opacity"
          >
            Open App
            <ArrowRight weight="bold" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-12 sm:py-20">
        <div className="max-w-2xl space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            <ShieldCheck weight="fill" className="h-3.5 w-3.5 text-status-optimal" />
            Systematic Training, Fuel & Readiness OS
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-[1.08]">
            Precision logging for strength, macros, and daily recovery.
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Built like a tactile field instrument—not a bloated dashboard. Log heavy sets with automatic rest intervals, track macros via verified whole-food & barcode databases, smooth noisy scale weight with 7-day EMA trends, and gauge daily training readiness with transparent math.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground hover:opacity-92 transition-opacity"
            >
              Launch Dashboard
              <ArrowRight weight="bold" className="h-4 w-4" />
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-bold text-foreground hover:border-border-strong transition-colors"
            >
              Calibrate TDEE & Macros
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Barbell,
              title: "Workout & Training",
              desc: "Live set grid, previous-session ghosts, auto rest timer, Olympic plate calculator, and Epley 1RM PR tracking.",
            },
            {
              icon: BowlFood,
              title: "Nutrition & Macros",
              desc: "Mifflin-St Jeor targets, USDA & Open Food Facts search, live camera barcode scanner, hydration, and future AI photo hook.",
            },
            {
              icon: ChartLineUp,
              title: "Body & Analytics",
              desc: "MacroFactor-style 7-day EMA weight trend, tape measurements, private before/after slider, and SVG muscle volume map.",
            },
            {
              icon: Heartbeat,
              title: "Sleep & Readiness",
              desc: "30-second morning check-in with an explainable 0–100 Readiness Score combining sleep, soreness, stress, and workload ratio.",
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-xl border border-border bg-card p-5 space-y-2.5"
              >
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon weight="fill" className="h-4.5 w-4.5" />
                </div>
                <h2 className="text-sm font-bold tracking-tight">{pillar.title}</h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
