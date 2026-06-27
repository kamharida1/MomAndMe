export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type SubscriptionTier = 'free' | 'premium' | 'family';

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  due_date: string | null;
  delivery_date: string | null;
  timezone: string;
  locale: string;
  onboarding_completed: boolean;
  subscription_tier: SubscriptionTier;
  is_super_admin: boolean;
  created_at: string;
  updated_at: string;
}

export type ProfileInsert = Omit<ProfileRow, 'created_at' | 'updated_at'> & {
  created_at?: string;
  updated_at?: string;
};

export type ProfileUpdate = Partial<ProfileInsert>;

export interface ChildRow {
  id: string;
  user_id: string;
  name: string;
  birth_date: string;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
  avatar_url: string | null;
  birth_weight_kg: number | null;
  birth_height_cm: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type ChildInsert = Omit<ChildRow, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export interface CoachSessionRow {
  id: string;
  user_id: string;
  child_id: string | null;
  title: string;
  created_at: string;
  updated_at: string;
}

export type CoachSessionInsert = Omit<CoachSessionRow, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export interface CoachMessageRow {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

export type CoachMessageInsert = Omit<CoachMessageRow, 'id' | 'created_at'> & {
  id?: string;
  created_at?: string;
};

export type TableDef<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<ProfileRow, ProfileInsert, ProfileUpdate>;
      children: TableDef<ChildRow, ChildInsert>;
      growth_records: TableDef<
        {
          id: string;
          child_id: string;
          recorded_at: string;
          weight_kg: number | null;
          height_cm: number | null;
          head_circumference_cm: number | null;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          child_id: string;
          recorded_at?: string;
          weight_kg?: number | null;
          height_cm?: number | null;
          head_circumference_cm?: number | null;
          notes?: string | null;
          created_at?: string;
        }
      >;
      milestone_completions: TableDef<
        {
          id: string;
          child_id: string;
          milestone_id: string;
          completed_at: string;
          notes: string | null;
          photo_url: string | null;
        },
        {
          id?: string;
          child_id: string;
          milestone_id: string;
          completed_at?: string;
          notes?: string | null;
          photo_url?: string | null;
        }
      >;
      mother_health_logs: TableDef<
        {
          id: string;
          user_id: string;
          logged_at: string;
          mood: number | null;
          sleep_hours: number | null;
          energy_level: number | null;
          pain_level: number | null;
          bleeding_level: number | null;
          notes: string | null;
          symptoms: string[] | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          logged_at?: string;
          mood?: number | null;
          sleep_hours?: number | null;
          energy_level?: number | null;
          pain_level?: number | null;
          bleeding_level?: number | null;
          notes?: string | null;
          symptoms?: string[] | null;
          created_at?: string;
        }
      >;
      vaccination_records: TableDef<
        {
          id: string;
          child_id: string;
          vaccine_name: string;
          scheduled_date: string;
          administered_date: string | null;
          dose_number: number;
          provider: string | null;
          notes: string | null;
          reminder_sent: boolean;
          created_at: string;
        },
        {
          id?: string;
          child_id: string;
          vaccine_name: string;
          scheduled_date: string;
          administered_date?: string | null;
          dose_number?: number;
          provider?: string | null;
          notes?: string | null;
          reminder_sent?: boolean;
          created_at?: string;
        }
      >;
      daily_routines: TableDef<
        {
          id: string;
          user_id: string;
          child_id: string | null;
          title: string;
          routine_type: 'feeding' | 'sleep' | 'bath' | 'play' | 'exercise' | 'self_care' | 'custom';
          scheduled_time: string | null;
          days_of_week: number[];
          is_active: boolean;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          child_id?: string | null;
          title: string;
          routine_type?: 'feeding' | 'sleep' | 'bath' | 'play' | 'exercise' | 'self_care' | 'custom';
          scheduled_time?: string | null;
          days_of_week?: number[];
          is_active?: boolean;
          created_at?: string;
        }
      >;
      routine_completions: TableDef<
        { id: string; routine_id: string; completed_at: string; notes: string | null },
        { id?: string; routine_id: string; completed_at?: string; notes?: string | null }
      >;
      exercise_challenges: TableDef<
        {
          id: string;
          title: string;
          description: string;
          category: 'postpartum' | 'core' | 'cardio' | 'flexibility' | 'pelvic_floor';
          difficulty: 'beginner' | 'intermediate' | 'advanced';
          duration_days: number;
          is_premium: boolean;
          image_url: string | null;
        },
        {
          id: string;
          title: string;
          description: string;
          category: 'postpartum' | 'core' | 'cardio' | 'flexibility' | 'pelvic_floor';
          difficulty: 'beginner' | 'intermediate' | 'advanced';
          duration_days: number;
          is_premium: boolean;
          image_url: string | null;
        }
      >;
      challenge_enrollments: TableDef<
        {
          id: string;
          user_id: string;
          challenge_id: string;
          started_at: string;
          completed_at: string | null;
          current_day: number;
          streak_days: number;
        },
        {
          id?: string;
          user_id: string;
          challenge_id: string;
          started_at?: string;
          completed_at?: string | null;
          current_day?: number;
          streak_days?: number;
        }
      >;
      coach_sessions: TableDef<CoachSessionRow, CoachSessionInsert>;
      coach_messages: TableDef<CoachMessageRow, CoachMessageInsert>;
      community_posts: TableDef<
        {
          id: string;
          user_id: string;
          content: string;
          category: 'general' | 'newborn' | 'toddler' | 'health' | 'nutrition' | 'mental_health';
          is_anonymous: boolean;
          likes_count: number;
          comments_count: number;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          content: string;
          category?: 'general' | 'newborn' | 'toddler' | 'health' | 'nutrition' | 'mental_health';
          is_anonymous?: boolean;
          likes_count?: number;
          comments_count?: number;
          created_at?: string;
        }
      >;
      push_tokens: TableDef<
        {
          id: string;
          user_id: string;
          token: string;
          platform: 'ios' | 'android';
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          token: string;
          platform?: 'ios' | 'android';
          created_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};

export type Profile = ProfileRow;
export type Child = ChildRow;
export type GrowthRecord = Database['public']['Tables']['growth_records']['Row'];
export type MotherHealthLog = Database['public']['Tables']['mother_health_logs']['Row'];
export type VaccinationRecord = Database['public']['Tables']['vaccination_records']['Row'];
export type DailyRoutine = Database['public']['Tables']['daily_routines']['Row'];
export type ExerciseChallenge = Database['public']['Tables']['exercise_challenges']['Row'];
export type CoachSession = CoachSessionRow;
export type CoachMessage = CoachMessageRow;
export type CommunityPost = Database['public']['Tables']['community_posts']['Row'];
