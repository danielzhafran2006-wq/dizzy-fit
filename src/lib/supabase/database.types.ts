export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      body_metrics: {
        Row: {
          arm_cm: number | null
          body_fat_pct: number | null
          chest_cm: number | null
          created_at: string
          id: string
          logged_date: string
          notes: string | null
          thigh_cm: number | null
          user_id: string
          waist_cm: number | null
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          arm_cm?: number | null
          body_fat_pct?: number | null
          chest_cm?: number | null
          created_at?: string
          id?: string
          logged_date?: string
          notes?: string | null
          thigh_cm?: number | null
          user_id: string
          waist_cm?: number | null
          weight_kg?: number | null
        }
        Update: {
          arm_cm?: number | null
          body_fat_pct?: number | null
          chest_cm?: number | null
          created_at?: string
          id?: string
          logged_date?: string
          notes?: string | null
          thigh_cm?: number | null
          user_id?: string
          waist_cm?: number | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "body_metrics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          category: string
          created_at: string
          created_by_user_id: string | null
          equipment: string
          id: string
          instructions: string | null
          is_system: boolean
          name: string
          primary_muscle: string
          secondary_muscles: string[]
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by_user_id?: string | null
          equipment?: string
          id?: string
          instructions?: string | null
          is_system?: boolean
          name: string
          primary_muscle: string
          secondary_muscles?: string[]
          slug?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          created_by_user_id?: string | null
          equipment?: string
          id?: string
          instructions?: string | null
          is_system?: boolean
          name?: string
          primary_muscle?: string
          secondary_muscles?: string[]
          slug?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exercises_created_by_user_id_fkey"
            columns: ["created_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      food_items: {
        Row: {
          barcode: string | null
          brand: string | null
          carbs_per_100g: number
          created_at: string
          created_by_user_id: string | null
          external_id: string | null
          external_source: string | null
          fat_per_100g: number
          id: string
          is_verified: boolean
          kcal_per_100g: number
          name: string
          protein_per_100g: number
          serving_label: string
          serving_size_g: number
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          brand?: string | null
          carbs_per_100g?: number
          created_at?: string
          created_by_user_id?: string | null
          external_id?: string | null
          external_source?: string | null
          fat_per_100g?: number
          id?: string
          is_verified?: boolean
          kcal_per_100g?: number
          name: string
          protein_per_100g?: number
          serving_label?: string
          serving_size_g?: number
        }
        Update: {
          barcode?: string | null
          brand?: string | null
          carbs_per_100g?: number
          created_at?: string
          created_by_user_id?: string | null
          external_id?: string | null
          external_source?: string | null
          fat_per_100g?: number
          id?: string
          is_verified?: boolean
          kcal_per_100g?: number
          name?: string
          protein_per_100g?: number
          serving_label?: string
          serving_size_g?: number
        }
        Relationships: [
          {
            foreignKeyName: "food_items_created_by_user_id_fkey"
            columns: ["created_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      food_logs: {
        Row: {
          ai_metadata: Json | null
          brand: string | null
          calories_kcal: number
          carbs_g: number
          created_at: string
          entry_source: string
          fat_g: number
          food_item_id: string | null
          food_name: string
          id: string
          logged_date: string
          meal_slot: string
          photo_storage_path: string | null
          protein_g: number
          serving_grams: number
          servings: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_metadata?: Json | null
          brand?: string | null
          calories_kcal?: number
          carbs_g?: number
          created_at?: string
          entry_source?: string
          fat_g?: number
          food_item_id?: string | null
          food_name: string
          id?: string
          logged_date?: string
          meal_slot: string
          photo_storage_path?: string | null
          protein_g?: number
          serving_grams?: number
          servings?: number
          user_id: string
        }
        Update: {
          ai_metadata?: Json | null
          brand?: string | null
          calories_kcal?: number
          carbs_g?: number
          created_at?: string
          entry_source?: string
          fat_g?: number
          food_item_id?: string | null
          food_name?: string
          id?: string
          logged_date?: string
          meal_slot?: string
          photo_storage_path?: string | null
          protein_g?: number
          serving_grams?: number
          servings?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "food_logs_food_item_id_fkey"
            columns: ["food_item_id"]
            isOneToOne: false
            referencedRelation: "food_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "food_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      hydration_logs: {
        Row: {
          amount_ml: number
          created_at: string
          id: string
          logged_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_ml: number
          created_at?: string
          id?: string
          logged_date?: string
          user_id: string
        }
        Update: {
          amount_ml?: number
          created_at?: string
          id?: string
          logged_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hydration_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nutrition_targets: {
        Row: {
          calories_kcal: number
          carbs_g: number
          fat_g: number
          id: string
          protein_g: number
          updated_at: string
          user_id: string
          water_ml: number
        }
        ComputedFields: never
        Insert: {
          calories_kcal?: number
          carbs_g?: number
          fat_g?: number
          id?: string
          protein_g?: number
          updated_at?: string
          user_id: string
          water_ml?: number
        }
        Update: {
          calories_kcal?: number
          carbs_g?: number
          fat_g?: number
          id?: string
          protein_g?: number
          updated_at?: string
          user_id?: string
          water_ml?: number
        }
        Relationships: [
          {
            foreignKeyName: "nutrition_targets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          activity_level: string
          age_years: number
          brand_accent: string
          created_at: string
          display_name: string
          height_cm: number
          id: string
          onboarding_completed: boolean
          primary_goal: string
          sex: string
          sleep_target_hours: number
          unit_length: string
          unit_weight: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_level?: string
          age_years?: number
          brand_accent?: string
          created_at?: string
          display_name?: string
          height_cm?: number
          id: string
          onboarding_completed?: boolean
          primary_goal?: string
          sex?: string
          sleep_target_hours?: number
          unit_length?: string
          unit_weight?: string
          updated_at?: string
        }
        Update: {
          activity_level?: string
          age_years?: number
          brand_accent?: string
          created_at?: string
          display_name?: string
          height_cm?: number
          id?: string
          onboarding_completed?: boolean
          primary_goal?: string
          sex?: string
          sleep_target_hours?: number
          unit_length?: string
          unit_weight?: string
          updated_at?: string
        }
        Relationships: []
      }
      progress_photos: {
        Row: {
          created_at: string
          id: string
          logged_date: string
          notes: string | null
          pose_tag: string
          storage_path: string
          user_id: string
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          logged_date?: string
          notes?: string | null
          pose_tag?: string
          storage_path: string
          user_id: string
          weight_kg?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          logged_date?: string
          notes?: string | null
          pose_tag?: string
          storage_path?: string
          user_id?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "progress_photos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recovery_checkins: {
        Row: {
          completed_habits: string[]
          created_at: string
          energy_level: number
          id: string
          logged_date: string
          notes: string | null
          readiness_score: number
          sleep_hours: number
          sleep_quality: number
          sore_muscles: string[]
          soreness_level: number
          steps_count: number
          stress_level: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_habits?: string[]
          created_at?: string
          energy_level?: number
          id?: string
          logged_date?: string
          notes?: string | null
          readiness_score?: number
          sleep_hours?: number
          sleep_quality?: number
          sore_muscles?: string[]
          soreness_level?: number
          steps_count?: number
          stress_level?: number
          user_id: string
        }
        Update: {
          completed_habits?: string[]
          created_at?: string
          energy_level?: number
          id?: string
          logged_date?: string
          notes?: string | null
          readiness_score?: number
          sleep_hours?: number
          sleep_quality?: number
          sore_muscles?: string[]
          soreness_level?: number
          steps_count?: number
          stress_level?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recovery_checkins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      routine_exercises: {
        Row: {
          exercise_id: string
          id: string
          rest_sec: number
          routine_id: string
          sort_order: number
          superset_group: string | null
          target_reps: string
          target_sets: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          exercise_id: string
          id?: string
          rest_sec?: number
          routine_id: string
          sort_order?: number
          superset_group?: string | null
          target_reps?: string
          target_sets?: number
          user_id: string
        }
        Update: {
          exercise_id?: string
          id?: string
          rest_sec?: number
          routine_id?: string
          sort_order?: number
          superset_group?: string | null
          target_reps?: string
          target_sets?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "routine_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_exercises_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_exercises_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      routines: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          sort_order: number
          split_tag: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          sort_order?: number
          split_tag?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          sort_order?: number
          split_tag?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "routines_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_exercises: {
        Row: {
          exercise_id: string | null
          exercise_name: string
          id: string
          notes: string | null
          primary_muscle: string
          sort_order: number
          user_id: string
          workout_session_id: string
        }
        ComputedFields: never
        Insert: {
          exercise_id?: string | null
          exercise_name: string
          id?: string
          notes?: string | null
          primary_muscle: string
          sort_order?: number
          user_id: string
          workout_session_id: string
        }
        Update: {
          exercise_id?: string | null
          exercise_name?: string
          id?: string
          notes?: string | null
          primary_muscle?: string
          sort_order?: number
          user_id?: string
          workout_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_workout_session_id_fkey"
            columns: ["workout_session_id"]
            isOneToOne: false
            referencedRelation: "workout_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_sessions: {
        Row: {
          completed_at: string
          created_at: string
          duration_sec: number
          id: string
          notes: string | null
          pr_count: number
          routine_id: string | null
          started_at: string
          title: string
          total_sets: number
          total_volume_kg: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          created_at?: string
          duration_sec?: number
          id?: string
          notes?: string | null
          pr_count?: number
          routine_id?: string | null
          started_at?: string
          title: string
          total_sets?: number
          total_volume_kg?: number
          user_id: string
        }
        Update: {
          completed_at?: string
          created_at?: string
          duration_sec?: number
          id?: string
          notes?: string | null
          pr_count?: number
          routine_id?: string | null
          started_at?: string
          title?: string
          total_sets?: number
          total_volume_kg?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sessions_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_sets: {
        Row: {
          estimated_1rm_kg: number
          id: string
          is_pr: boolean
          reps: number
          rpe: number | null
          set_number: number
          set_type: string
          user_id: string
          weight_kg: number
          workout_exercise_id: string
        }
        ComputedFields: never
        Insert: {
          estimated_1rm_kg?: number
          id?: string
          is_pr?: boolean
          reps?: number
          rpe?: number | null
          set_number: number
          set_type?: string
          user_id: string
          weight_kg?: number
          workout_exercise_id: string
        }
        Update: {
          estimated_1rm_kg?: number
          id?: string
          is_pr?: boolean
          reps?: number
          rpe?: number | null
          set_number?: number
          set_type?: string
          user_id?: string
          weight_kg?: number
          workout_exercise_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_sets_workout_exercise_id_fkey"
            columns: ["workout_exercise_id"]
            isOneToOne: false
            referencedRelation: "workout_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
