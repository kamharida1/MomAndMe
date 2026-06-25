export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          due_date: string | null;
          delivery_date: string | null;
          timezone: string;
          locale: string;
          onboarding_completed: boolean;
          subscription_tier: 'free' | 'premium' | 'family';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      children: {
        Row: {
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
        };
        Insert: Omit<Database['public']['Tables']['children']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['children']['Insert']>;
      };
      growth_records: {
        Row: {
          id: string;
          child_id: string;
          recorded_at: string;
          weight_kg: number | null;
          height_cm: number | null;
          head_circumference_cm: number | null;
          notes: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['growth_records']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['growth_records']['Insert']>;
      };
      milestone_completions: {
        Row: {
          id: string;
          child_id: string;
          milestone_id: string;
          completed_at: string;
          notes: string | null;
          photo_url: string | null;
        };
        Insert: Omit<Database['public']['Tables']['milestone_completions']['Row'], 'id'> & { id?: string };
        Update: Partial<Database['public']['Tables']['milestone_completions']['Insert']>;
      };
      mother_health_logs: {
        Row: {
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
        };
        Insert: Omit<Database['public']['Tables']['mother_health_logs']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['mother_health_logs']['Insert']>;
      };
      vaccination_records: {
        Row: {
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
        };
        Insert: Omit<Database['public']['Tables']['vaccination_records']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['vaccination_records']['Insert']>;
      };
      daily_routines: {
        Row: {
          id: string;
          user_id: string;
          child_id: string | null;
          title: string;
          routine_type: 'feeding' | 'sleep' | 'bath' | 'play' | 'exercise' | 'self_care' | 'custom';
          scheduled_time: string | null;
          days_of_week: number[];
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['daily_routines']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['daily_routines']['Insert']>;
      };
      routine_completions: {
        Row: {
          id: string;
          routine_id: string;
          completed_at: string;
          notes: string | null;
        };
        Insert: Omit<Database['public']['Tables']['routine_completions']['Row'], 'id'> & { id?: string };
        Update: Partial<Database['public']['Tables']['routine_completions']['Insert']>;
      };
      exercise_challenges: {
        Row: {
          id: string;
          title: string;
          description: string;
          category: 'postpartum' | 'core' | 'cardio' | 'flexibility' | 'pelvic_floor';
          difficulty: 'beginner' | 'intermediate' | 'advanced';
          duration_days: number;
          is_premium: boolean;
          image_url: string | null;
        };
        Insert: Database['public']['Tables']['exercise_challenges']['Row'];
        Update: Partial<Database['public']['Tables']['exercise_challenges']['Insert']>;
      };
      challenge_enrollments: {
        Row: {
          id: string;
          user_id: string;
          challenge_id: string;
          started_at: string;
          completed_at: string | null;
          current_day: number;
          streak_days: number;
        };
        Insert: Omit<Database['public']['Tables']['challenge_enrollments']['Row'], 'id'> & { id?: string };
        Update: Partial<Database['public']['Tables']['challenge_enrollments']['Insert']>;
      };
      coach_sessions: {
        Row: {
          id: string;
          user_id: string;
          child_id: string | null;
          title: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['coach_sessions']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['coach_sessions']['Insert']>;
      };
      coach_messages: {
        Row: {
          id: string;
          session_id: string;
          role: 'user' | 'assistant' | 'system';
          content: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['coach_messages']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['coach_messages']['Insert']>;
      };
      community_posts: {
        Row: {
          id: string;
          user_id: string;
          content: string;
          category: 'general' | 'newborn' | 'toddler' | 'health' | 'nutrition' | 'mental_health';
          is_anonymous: boolean;
          likes_count: number;
          comments_count: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['community_posts']['Row'], 'id' | 'likes_count' | 'comments_count' | 'created_at'> & {
          id?: string;
          likes_count?: number;
          comments_count?: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['community_posts']['Insert']>;
      };
      push_tokens: {
        Row: {
          id: string;
          user_id: string;
          token: string;
          platform: 'ios' | 'android';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['push_tokens']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['push_tokens']['Insert']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Child = Database['public']['Tables']['children']['Row'];
export type GrowthRecord = Database['public']['Tables']['growth_records']['Row'];
export type MotherHealthLog = Database['public']['Tables']['mother_health_logs']['Row'];
export type VaccinationRecord = Database['public']['Tables']['vaccination_records']['Row'];
export type DailyRoutine = Database['public']['Tables']['daily_routines']['Row'];
export type ExerciseChallenge = Database['public']['Tables']['exercise_challenges']['Row'];
export type CoachSession = Database['public']['Tables']['coach_sessions']['Row'];
export type CoachMessage = Database['public']['Tables']['coach_messages']['Row'];
export type CommunityPost = Database['public']['Tables']['community_posts']['Row'];

export type SubscriptionTier = Profile['subscription_tier'];
