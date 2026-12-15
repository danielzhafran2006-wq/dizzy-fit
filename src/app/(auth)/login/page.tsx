"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle,
  CloudArrowUp,
  EnvelopeSimple,
  LockKey,
  User,
} from "@phosphor-icons/react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = React.useState<"signin" | "signup" | "magic">("signin");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [displayName, setDisplayName] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      toast.error("Supabase environment variables are not configured.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        toast.success("Magic sign-in link sent to your inbox.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName || email.split("@")[0] },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        if (data.session) {
          toast.success("Account created. Welcome to Dizzy Fit!");
          router.push("/onboarding");
        } else {
          toast.success("Check your email to confirm your Dizzy Fit account.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success("Signed in and synced.");
        router.push("/dashboard");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-foreground text-background font-black text-xs tracking-tighter">
              DF
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight leading-none">
                DIZZY FIT
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mt-0.5">
                Cloud Athlete Sync
              </span>
            </div>
          </Link>
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip to App →
          </Link>
        </div>

        <Card>
          <CardHeader>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 mb-3">
              {(
                [
                  { id: "signin", label: "Sign In" },
                  { id: "signup", label: "Create Account" },
                  { id: "magic", label: "Magic Link" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    mode === tab.id
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <CardTitle>
              {mode === "signup"
                ? "Create your athlete profile"
                : mode === "magic"
                ? "Passwordless email link"
                : "Welcome back"}
            </CardTitle>
            <CardDescription>
              Sync your workouts, macro logs, body metrics, and readiness score across devices via Supabase PostgreSQL with Row Level Security.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "signup" ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    Display Name
                  </label>
                  <Input
                    placeholder="e.g. Daniel"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                  />
                </div>
              ) : null}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <EnvelopeSimple className="h-3.5 w-3.5 text-muted-foreground" />
                  Email Address
                </label>
                <Input
                  type="email"
                  placeholder="athlete@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {mode !== "magic" ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <LockKey className="h-3.5 w-3.5 text-muted-foreground" />
                    Password
                  </label>
                  <Input
                    type="password"
                    placeholder="At least 6 characters"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              ) : null}

              <Button
                type="submit"
                className="w-full mt-2"
                size="lg"
                disabled={loading}
              >
                <CloudArrowUp weight="bold" className="h-4.5 w-4.5" />
                {loading
                  ? "Connecting..."
                  : mode === "signup"
                  ? "Create Account & Calibrate"
                  : mode === "magic"
                  ? "Send Magic Link"
                  : "Sign In & Sync"}
              </Button>
            </form>

            <div className="mt-5 border-t border-border pt-4">
              <Link
                href="/onboarding"
                className="flex items-center justify-between rounded-lg border border-border bg-muted/50 px-3.5 py-2.5 text-xs font-semibold text-foreground hover:border-border-strong transition-colors"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle weight="fill" className="h-4 w-4 text-status-optimal" />
                  Use Offline-First Mode (No login required)
                </span>
                <ArrowRight weight="bold" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
