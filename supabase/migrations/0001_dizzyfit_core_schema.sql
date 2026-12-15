-- Dizzy Fit Core PostgreSQL Schema, Indexes, Storage Buckets, and Row Level Security

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Athlete',
  unit_weight text not null default 'kg' check (unit_weight in ('kg', 'lb')),
  unit_length text not null default 'cm' check (unit_length in ('cm', 'in')),
  sex text not null default 'male' check (sex in ('male', 'female')),
  age_years int not null default 25 check (age_years between 13 and 110),
  height_cm numeric(5,2) not null default 175.00,
  activity_level text not null default 'moderate' check (activity_level in ('sedentary', 'light', 'moderate', 'active', 'athlete')),
  primary_goal text not null default 'recomp' check (primary_goal in ('cut', 'recomp', 'maintain', 'lean_bulk')),
  sleep_target_hours numeric(3,1) not null default 8.0,
  brand_accent text not null default 'ember' check (brand_accent in ('ember', 'lime', 'cobalt')),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ( (select auth.uid()) = id );

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ( (select auth.uid()) = id );

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ( (select auth.uid()) = id )
  with check ( (select auth.uid()) = id );

-- Auto-create profile row on signup with hardened search_path
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, 'Athlete'), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. EXERCISES (System seed + User custom exercises)
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  created_by_user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  primary_muscle text not null,
  secondary_muscles text[] not null default '{}',
  equipment text not null default 'Barbell',
  category text not null default 'strength',
  instructions text,
  is_system boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_exercises_created_by on public.exercises(created_by_user_id);
create index if not exists idx_exercises_primary_muscle on public.exercises(primary_muscle);

alter table public.exercises enable row level security;

create policy "exercises_select_system_or_own" on public.exercises
  for select to authenticated, anon
  using ( is_system = true or (select auth.uid()) = created_by_user_id );

create policy "exercises_insert_own" on public.exercises
  for insert to authenticated
  with check ( is_system = false and (select auth.uid()) = created_by_user_id );

create policy "exercises_update_own" on public.exercises
  for update to authenticated
  using ( is_system = false and (select auth.uid()) = created_by_user_id )
  with check ( is_system = false and (select auth.uid()) = created_by_user_id );

create policy "exercises_delete_own" on public.exercises
  for delete to authenticated
  using ( is_system = false and (select auth.uid()) = created_by_user_id );

-- 3. ROUTINES & ROUTINE EXERCISES
create table if not exists public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  split_tag text not null default 'Custom',
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_routines_user_id on public.routines(user_id);
alter table public.routines enable row level security;

create policy "routines_select_own" on public.routines
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "routines_insert_own" on public.routines
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "routines_update_own" on public.routines
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
create policy "routines_delete_own" on public.routines
  for delete to authenticated using ( (select auth.uid()) = user_id );

create table if not exists public.routine_exercises (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.routines(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  sort_order int not null default 0,
  target_sets int not null default 3,
  target_reps text not null default '8-10',
  rest_sec int not null default 90,
  superset_group text
);

create index if not exists idx_routine_exercises_routine on public.routine_exercises(routine_id);
create index if not exists idx_routine_exercises_user on public.routine_exercises(user_id);
create index if not exists idx_routine_exercises_exercise on public.routine_exercises(exercise_id);
alter table public.routine_exercises enable row level security;

create policy "routine_exercises_select_own" on public.routine_exercises
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "routine_exercises_insert_own" on public.routine_exercises
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "routine_exercises_update_own" on public.routine_exercises
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
create policy "routine_exercises_delete_own" on public.routine_exercises
  for delete to authenticated using ( (select auth.uid()) = user_id );

-- 4. WORKOUT SESSIONS, WORKOUT EXERCISES & SETS
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  routine_id uuid references public.routines(id) on delete set null,
  title text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz not null default now(),
  duration_sec int not null default 0,
  total_volume_kg numeric(10,2) not null default 0,
  total_sets int not null default 0,
  pr_count int not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_workout_sessions_user_completed on public.workout_sessions(user_id, completed_at desc);
create index if not exists idx_workout_sessions_routine on public.workout_sessions(routine_id);
alter table public.workout_sessions enable row level security;

create policy "workout_sessions_select_own" on public.workout_sessions
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "workout_sessions_insert_own" on public.workout_sessions
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "workout_sessions_update_own" on public.workout_sessions
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
create policy "workout_sessions_delete_own" on public.workout_sessions
  for delete to authenticated using ( (select auth.uid()) = user_id );

create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_session_id uuid not null references public.workout_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id uuid references public.exercises(id) on delete set null,
  exercise_name text not null,
  primary_muscle text not null,
  sort_order int not null default 0,
  notes text
);

create index if not exists idx_workout_exercises_session on public.workout_exercises(workout_session_id);
create index if not exists idx_workout_exercises_user on public.workout_exercises(user_id);
create index if not exists idx_workout_exercises_exercise on public.workout_exercises(exercise_id);
alter table public.workout_exercises enable row level security;

create policy "workout_exercises_select_own" on public.workout_exercises
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "workout_exercises_insert_own" on public.workout_exercises
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "workout_exercises_update_own" on public.workout_exercises
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
create policy "workout_exercises_delete_own" on public.workout_exercises
  for delete to authenticated using ( (select auth.uid()) = user_id );

create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references public.workout_exercises(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  set_number int not null,
  set_type text not null default 'working' check (set_type in ('warmup', 'working', 'drop', 'failure')),
  weight_kg numeric(7,2) not null default 0,
  reps int not null default 0,
  rpe numeric(3,1),
  estimated_1rm_kg numeric(7,2) not null default 0,
  is_pr boolean not null default false
);

create index if not exists idx_workout_sets_workout_exercise on public.workout_sets(workout_exercise_id);
create index if not exists idx_workout_sets_user on public.workout_sets(user_id);
alter table public.workout_sets enable row level security;

create policy "workout_sets_select_own" on public.workout_sets
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "workout_sets_insert_own" on public.workout_sets
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "workout_sets_update_own" on public.workout_sets
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
create policy "workout_sets_delete_own" on public.workout_sets
  for delete to authenticated using ( (select auth.uid()) = user_id );

-- 5. NUTRITION TARGETS, FOOD ITEMS, FOOD LOGS & HYDRATION
create table if not exists public.nutrition_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  calories_kcal int not null default 2400,
  protein_g int not null default 155,
  carbs_g int not null default 265,
  fat_g int not null default 72,
  water_ml int not null default 2800,
  updated_at timestamptz not null default now()
);

alter table public.nutrition_targets enable row level security;

create policy "nutrition_targets_select_own" on public.nutrition_targets
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "nutrition_targets_insert_own" on public.nutrition_targets
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "nutrition_targets_update_own" on public.nutrition_targets
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

create table if not exists public.food_items (
  id uuid primary key default gen_random_uuid(),
  created_by_user_id uuid references public.profiles(id) on delete cascade,
  external_source text,
  external_id text,
  barcode text,
  name text not null,
  brand text,
  serving_size_g numeric(7,2) not null default 100,
  serving_label text not null default '100g',
  kcal_per_100g numeric(7,2) not null default 0,
  protein_per_100g numeric(7,2) not null default 0,
  carbs_per_100g numeric(7,2) not null default 0,
  fat_per_100g numeric(7,2) not null default 0,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_food_items_created_by on public.food_items(created_by_user_id);
create index if not exists idx_food_items_barcode on public.food_items(barcode) where barcode is not null;
alter table public.food_items enable row level security;

create policy "food_items_select_verified_or_own" on public.food_items
  for select to authenticated, anon
  using ( is_verified = true or (select auth.uid()) = created_by_user_id );
create policy "food_items_insert_own" on public.food_items
  for insert to authenticated
  with check ( is_verified = false and (select auth.uid()) = created_by_user_id );
create policy "food_items_update_own" on public.food_items
  for update to authenticated
  using ( is_verified = false and (select auth.uid()) = created_by_user_id )
  with check ( is_verified = false and (select auth.uid()) = created_by_user_id );
create policy "food_items_delete_own" on public.food_items
  for delete to authenticated
  using ( is_verified = false and (select auth.uid()) = created_by_user_id );

create table if not exists public.food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  food_item_id uuid references public.food_items(id) on delete set null,
  logged_date date not null default current_date,
  meal_slot text not null check (meal_slot in ('breakfast', 'lunch', 'dinner', 'snacks')),
  food_name text not null,
  brand text,
  serving_grams numeric(7,2) not null default 100,
  servings numeric(6,2) not null default 1,
  calories_kcal numeric(7,1) not null default 0,
  protein_g numeric(6,1) not null default 0,
  carbs_g numeric(6,1) not null default 0,
  fat_g numeric(6,1) not null default 0,
  entry_source text not null default 'manual' check (entry_source in ('manual', 'database', 'barcode', 'recipe', 'ai_photo')),
  photo_storage_path text,
  ai_metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_food_logs_user_date on public.food_logs(user_id, logged_date desc);
create index if not exists idx_food_logs_food_item on public.food_logs(food_item_id);
alter table public.food_logs enable row level security;

create policy "food_logs_select_own" on public.food_logs
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "food_logs_insert_own" on public.food_logs
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "food_logs_update_own" on public.food_logs
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
create policy "food_logs_delete_own" on public.food_logs
  for delete to authenticated using ( (select auth.uid()) = user_id );

create table if not exists public.hydration_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  logged_date date not null default current_date,
  amount_ml int not null check (amount_ml > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_hydration_logs_user_date on public.hydration_logs(user_id, logged_date desc);
alter table public.hydration_logs enable row level security;

create policy "hydration_logs_select_own" on public.hydration_logs
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "hydration_logs_insert_own" on public.hydration_logs
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "hydration_logs_delete_own" on public.hydration_logs
  for delete to authenticated using ( (select auth.uid()) = user_id );

-- 6. BODY METRICS & PROGRESS PHOTOS
create table if not exists public.body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  logged_date date not null default current_date,
  weight_kg numeric(5,2),
  body_fat_pct numeric(4,1),
  waist_cm numeric(5,1),
  chest_cm numeric(5,1),
  arm_cm numeric(5,1),
  thigh_cm numeric(5,1),
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, logged_date)
);

create index if not exists idx_body_metrics_user_date on public.body_metrics(user_id, logged_date desc);
alter table public.body_metrics enable row level security;

create policy "body_metrics_select_own" on public.body_metrics
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "body_metrics_insert_own" on public.body_metrics
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "body_metrics_update_own" on public.body_metrics
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
create policy "body_metrics_delete_own" on public.body_metrics
  for delete to authenticated using ( (select auth.uid()) = user_id );

create table if not exists public.progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  logged_date date not null default current_date,
  pose_tag text not null default 'front' check (pose_tag in ('front', 'side', 'back')),
  storage_path text not null,
  weight_kg numeric(5,2),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_progress_photos_user_date on public.progress_photos(user_id, logged_date desc);
alter table public.progress_photos enable row level security;

create policy "progress_photos_select_own" on public.progress_photos
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "progress_photos_insert_own" on public.progress_photos
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "progress_photos_delete_own" on public.progress_photos
  for delete to authenticated using ( (select auth.uid()) = user_id );

-- 7. RECOVERY CHECK-INS & DAILY WELLNESS HABITS
create table if not exists public.recovery_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  logged_date date not null default current_date,
  sleep_hours numeric(3,1) not null default 7.5,
  sleep_quality int not null default 4 check (sleep_quality between 1 and 5),
  energy_level int not null default 4 check (energy_level between 1 and 5),
  soreness_level int not null default 2 check (soreness_level between 1 and 5),
  stress_level int not null default 2 check (stress_level between 1 and 5),
  steps_count int not null default 0,
  readiness_score int not null default 78 check (readiness_score between 0 and 100),
  sore_muscles text[] not null default '{}',
  completed_habits text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, logged_date)
);

create index if not exists idx_recovery_checkins_user_date on public.recovery_checkins(user_id, logged_date desc);
alter table public.recovery_checkins enable row level security;

create policy "recovery_checkins_select_own" on public.recovery_checkins
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "recovery_checkins_insert_own" on public.recovery_checkins
  for insert to authenticated with check ( (select auth.uid()) = user_id );
create policy "recovery_checkins_update_own" on public.recovery_checkins
  for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
create policy "recovery_checkins_delete_own" on public.recovery_checkins
  for delete to authenticated using ( (select auth.uid()) = user_id );

-- 8. PRIVATE STORAGE BUCKETS (Progress Photos + Future Meal Photos)
insert into storage.buckets (id, name, public)
values
  ('progress-photos', 'progress-photos', false),
  ('meal-photos', 'meal-photos', false)
on conflict (id) do nothing;

create policy "storage_private_photos_select" on storage.objects
  for select to authenticated
  using (
    bucket_id in ('progress-photos', 'meal-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "storage_private_photos_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('progress-photos', 'meal-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "storage_private_photos_update" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('progress-photos', 'meal-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('progress-photos', 'meal-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "storage_private_photos_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('progress-photos', 'meal-photos')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
