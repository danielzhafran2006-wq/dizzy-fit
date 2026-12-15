"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Barbell,
  BowlFood,
  ChartLineUp,
  GearSix,
  Heartbeat,
  Moon,
  Play,
  Pulse,
  Sun,
  Timer,
} from "@phosphor-icons/react";
import { cn, formatDuration } from "@/lib/utils";
import { useActiveWorkoutStore } from "@/features/workout/use-active-workout";
import { usePreferencesStore } from "@/features/platform/use-preferences";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Today", icon: Pulse },
  { href: "/train", label: "Train", icon: Barbell },
  { href: "/fuel", label: "Fuel", icon: BowlFood },
  { href: "/progress", label: "Progress", icon: ChartLineUp },
  { href: "/recovery", label: "Recovery", icon: Heartbeat },
] as const;

function LiveWorkoutMiniBar({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const isActive = useActiveWorkoutStore((s) => s.isActive);
  const title = useActiveWorkoutStore((s) => s.title);
  const startedAtMs = useActiveWorkoutStore((s) => s.startedAtMs);
  const restEndsAtMs = useActiveWorkoutStore((s) => s.restEndsAtMs);
  const exercises = useActiveWorkoutStore((s) => s.exercises);

  const [now, setNow] = React.useState(() => Date.now());

  React.useEffect(() => {
    if (!isActive) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isActive]);

  if (!isActive || pathname === "/train/active") return null;

  const elapsedSec = startedAtMs
    ? Math.max(0, Math.floor((now - startedAtMs) / 1000))
    : 0;
  const restRemainingSec = restEndsAtMs
    ? Math.max(0, Math.ceil((restEndsAtMs - now) / 1000))
    : 0;
  const completedSets = exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );

  if (compact) {
    return (
      <Link
        href="/train/active"
        className="block space-y-2 rounded-xl border border-primary/35 bg-card p-3 shadow-xs hover:border-primary transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-optimal opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-status-optimal" />
            </span>
            <p className="truncate text-xs font-bold text-foreground">{title}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
            <Play weight="fill" className="h-2.5 w-2.5" />
            Resume
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="num text-muted-foreground">
            {formatDuration(elapsedSec)} · {completedSets} sets
          </span>
          {restRemainingSec > 0 ? (
            <span className="num inline-flex items-center gap-1 rounded bg-primary-soft px-1.5 py-0.5 font-bold text-primary">
              <Timer weight="bold" className="h-3 w-3" />
              {formatDuration(restRemainingSec)}
            </span>
          ) : null}
        </div>
      </Link>
    );
  }

  return (
    <Link
      href="/train/active"
      className="flex items-center justify-between gap-3 rounded-xl border border-primary/35 bg-card px-3.5 py-2.5 shadow-sm hover:border-primary transition-colors"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-optimal opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-status-optimal" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-foreground">{title}</p>
          <p className="num whitespace-nowrap text-[11px] text-muted-foreground">
            {formatDuration(elapsedSec)} · {completedSets} sets logged
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {restRemainingSec > 0 ? (
          <span className="num inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-[11px] font-bold text-primary">
            <Timer weight="bold" className="h-3 w-3" />
            {formatDuration(restRemainingSec)}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
          <Play weight="fill" className="h-3 w-3" />
          Resume
        </span>
      </div>
    </Link>
  );
}

export function AppShell({
  children,
  userEmail,
}: {
  children: React.ReactNode;
  userEmail?: string | null;
}) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const displayName = usePreferencesStore((s) => s.displayName);
  const weightUnit = usePreferencesStore((s) => s.weightUnit);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <div className="flex min-h-dvh w-full bg-background text-foreground">
      {/* Desktop Athletic Left Rail */}
      <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-card/75">
        <div className="flex h-15 items-center justify-between border-b border-border px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background font-black text-xs tracking-tighter">
              DF
            </div>
            <div>
              <span className="block text-sm font-extrabold tracking-tight leading-none">
                DIZZY FIT
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mt-0.5">
                Athletic OS
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <Sun weight="bold" className="hidden h-4 w-4 dark:block" />
            <Moon weight="bold" className="block h-4 w-4 dark:hidden" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                )}
              >
                {active ? (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />
                ) : null}
                <Icon
                  weight={active ? "fill" : "regular"}
                  className="h-4.5 w-4.5 shrink-0"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-border p-3">
          <LiveWorkoutMiniBar compact />

          <div className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-foreground">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {userEmail ?? `Local · ${weightUnit.toUpperCase()}`}
              </p>
            </div>
            <Link
              href="/settings"
              aria-label="Settings"
              className={cn(
                "rounded-lg p-1.5 transition-colors",
                pathname.startsWith("/settings")
                  ? "bg-primary-soft text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <GearSix
                weight={pathname.startsWith("/settings") ? "fill" : "regular"}
                className="h-4.5 w-4.5"
              />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-13.5 items-center justify-between border-b border-border bg-background/92 px-4 backdrop-blur-md md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background font-black text-[11px] tracking-tighter">
              DF
            </div>
            <span className="text-sm font-extrabold tracking-tight">
              DIZZY FIT
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <span className="num rounded-md border border-border bg-card px-2 py-0.5 text-[10px] font-bold uppercase text-muted-foreground">
              {weightUnit}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Sun weight="bold" className="hidden h-4.5 w-4.5 dark:block" />
              <Moon weight="bold" className="block h-4.5 w-4.5 dark:hidden" />
            </button>
            <Link
              href="/settings"
              aria-label="Settings"
              className={cn(
                "rounded-lg p-2 transition-colors",
                pathname.startsWith("/settings")
                  ? "bg-primary-soft text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <GearSix
                weight={pathname.startsWith("/settings") ? "fill" : "regular"}
                className="h-4.5 w-4.5"
              />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-32 md:px-8 md:py-7 md:pb-12">
          {children}
        </main>

        {/* Mobile Floating Active Workout Bar */}
        <div className="fixed inset-x-3 bottom-17.5 z-40 md:hidden">
          <LiveWorkoutMiniBar />
        </div>

        {/* Mobile Thumb-Zone Bottom Navigation */}
        <nav
          aria-label="Primary navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md md:hidden"
        >
          <div className="mx-auto grid h-16 max-w-lg grid-cols-5 px-1">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors",
                    active
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active ? (
                    <span className="absolute top-0 h-0.5 w-7 rounded-b-full bg-primary" />
                  ) : null}
                  <Icon
                    weight={active ? "fill" : "regular"}
                    className="h-5 w-5"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
