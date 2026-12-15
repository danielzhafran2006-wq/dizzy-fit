import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase cloud client is not configured" },
      { status: 400 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const [profile, targets, workouts, foods, body, recovery] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("nutrition_targets")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase.from("workout_sessions").select("*").eq("user_id", user.id),
    supabase.from("food_logs").select("*").eq("user_id", user.id),
    supabase.from("body_metrics").select("*").eq("user_id", user.id),
    supabase.from("recovery_checkins").select("*").eq("user_id", user.id),
  ]);

  metric("platform.cloud_export", 1, { outcome: "success" });

  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    app: "Dizzy Fit",
    profile: profile.data,
    nutritionTargets: targets.data,
    workoutSessions: workouts.data ?? [],
    foodLogs: foods.data ?? [],
    bodyMetrics: body.data ?? [],
    recoveryCheckins: recovery.data ?? [],
  });
}
