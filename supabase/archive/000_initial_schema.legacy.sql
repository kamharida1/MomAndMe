-- Mama & Me — Supabase Database Schema
-- Run: supabase db push (or apply via Supabase Dashboard SQL editor)

-- UUID generation: use pgcrypto (uuid-ossp is unreliable on hosted Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  due_date DATE,
  delivery_date DATE,
  timezone TEXT DEFAULT 'UTC',
  locale TEXT DEFAULT 'en',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'premium', 'family')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- CHILDREN
-- ============================================================
CREATE TABLE children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  birth_date DATE NOT NULL,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  avatar_url TEXT,
  birth_weight_kg DECIMAL(5,2),
  birth_height_cm DECIMAL(5,1),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_children_user_id ON children(user_id);

-- ============================================================
-- GROWTH TRACKING
-- ============================================================
CREATE TABLE growth_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  recorded_at DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg DECIMAL(5,2),
  height_cm DECIMAL(5,1),
  head_circumference_cm DECIMAL(4,1),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_growth_child_id ON growth_records(child_id);

-- ============================================================
-- MILESTONES (reference data + completions)
-- ============================================================
CREATE TABLE milestone_templates (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  life_stage TEXT NOT NULL,
  age_range_start_months INT,
  age_range_end_months INT,
  category TEXT CHECK (category IN ('motor', 'cognitive', 'language', 'social', 'feeding'))
);

CREATE TABLE milestone_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  milestone_id TEXT NOT NULL REFERENCES milestone_templates(id),
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  photo_url TEXT,
  UNIQUE(child_id, milestone_id)
);

-- ============================================================
-- MOTHER HEALTH LOGS
-- ============================================================
CREATE TABLE mother_health_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  logged_at DATE NOT NULL DEFAULT CURRENT_DATE,
  mood INT CHECK (mood BETWEEN 1 AND 5),
  sleep_hours DECIMAL(3,1),
  energy_level INT CHECK (energy_level BETWEEN 1 AND 5),
  pain_level INT CHECK (pain_level BETWEEN 0 AND 10),
  bleeding_level INT CHECK (bleeding_level BETWEEN 0 AND 5),
  notes TEXT,
  symptoms TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_health_logs_user_id ON mother_health_logs(user_id);

-- ============================================================
-- VACCINATIONS
-- ============================================================
CREATE TABLE vaccination_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  vaccine_name TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  administered_date DATE,
  dose_number INT DEFAULT 1,
  provider TEXT,
  notes TEXT,
  reminder_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_vaccinations_child_id ON vaccination_records(child_id);
CREATE INDEX idx_vaccinations_scheduled ON vaccination_records(scheduled_date) WHERE administered_date IS NULL;

-- ============================================================
-- DAILY ROUTINES
-- ============================================================
CREATE TABLE daily_routines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES children(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  routine_type TEXT CHECK (routine_type IN ('feeding', 'sleep', 'bath', 'play', 'exercise', 'self_care', 'custom')),
  scheduled_time TIME,
  days_of_week INT[] DEFAULT ARRAY[0,1,2,3,4,5,6],
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE routine_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  routine_id UUID NOT NULL REFERENCES daily_routines(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT
);

-- ============================================================
-- EXERCISE CHALLENGES
-- ============================================================
CREATE TABLE exercise_challenges (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT CHECK (category IN ('postpartum', 'core', 'cardio', 'flexibility', 'pelvic_floor')),
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  duration_days INT NOT NULL,
  is_premium BOOLEAN DEFAULT FALSE,
  image_url TEXT
);

CREATE TABLE challenge_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  challenge_id TEXT NOT NULL REFERENCES exercise_challenges(id),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  current_day INT DEFAULT 1,
  streak_days INT DEFAULT 0,
  UNIQUE(user_id, challenge_id)
);

-- ============================================================
-- AI COACH
-- ============================================================
CREATE TABLE coach_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES children(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'New conversation',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE coach_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES coach_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_coach_messages_session ON coach_messages(session_id);

-- ============================================================
-- COMMUNITY
-- ============================================================
CREATE TABLE community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) <= 2000),
  category TEXT CHECK (category IN ('general', 'newborn', 'toddler', 'health', 'nutrition', 'mental_health')),
  is_anonymous BOOLEAN DEFAULT FALSE,
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) <= 1000),
  is_anonymous BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE community_likes (
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

-- ============================================================
-- PUSH NOTIFICATIONS
-- ============================================================
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  platform TEXT CHECK (platform IN ('ios', 'android')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, token)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE growth_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestone_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mother_health_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE vaccination_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE routine_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only access their own
CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Children: owner only
CREATE POLICY "Users manage own children" ON children FOR ALL USING (auth.uid() = user_id);

-- Growth records: via child ownership
CREATE POLICY "Users manage child growth" ON growth_records FOR ALL
  USING (EXISTS (SELECT 1 FROM children WHERE children.id = growth_records.child_id AND children.user_id = auth.uid()));

-- Health logs: owner only
CREATE POLICY "Users manage own health logs" ON mother_health_logs FOR ALL USING (auth.uid() = user_id);

-- Vaccinations: via child ownership
CREATE POLICY "Users manage child vaccinations" ON vaccination_records FOR ALL
  USING (EXISTS (SELECT 1 FROM children WHERE children.id = vaccination_records.child_id AND children.user_id = auth.uid()));

-- Routines: owner only
CREATE POLICY "Users manage own routines" ON daily_routines FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage routine completions" ON routine_completions FOR ALL
  USING (EXISTS (SELECT 1 FROM daily_routines WHERE daily_routines.id = routine_completions.routine_id AND daily_routines.user_id = auth.uid()));

-- Challenges: owner only
CREATE POLICY "Users manage own challenge enrollments" ON challenge_enrollments FOR ALL USING (auth.uid() = user_id);

-- Coach: owner only
CREATE POLICY "Users manage own coach sessions" ON coach_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own coach messages" ON coach_messages FOR ALL
  USING (EXISTS (SELECT 1 FROM coach_sessions WHERE coach_sessions.id = coach_messages.session_id AND coach_sessions.user_id = auth.uid()));

-- Community: read all, write own
CREATE POLICY "Anyone reads community posts" ON community_posts FOR SELECT USING (true);
CREATE POLICY "Users create own posts" ON community_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own posts" ON community_posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own posts" ON community_posts FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Anyone reads comments" ON community_comments FOR SELECT USING (true);
CREATE POLICY "Users create comments" ON community_comments FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own likes" ON community_likes FOR ALL USING (auth.uid() = user_id);

-- Push tokens: owner only
CREATE POLICY "Users manage own push tokens" ON push_tokens FOR ALL USING (auth.uid() = user_id);

-- Reference tables (public read)
ALTER TABLE milestone_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read milestones" ON milestone_templates FOR SELECT USING (true);

ALTER TABLE exercise_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read challenges" ON exercise_challenges FOR SELECT USING (true);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER children_updated_at BEFORE UPDATE ON children FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER coach_sessions_updated_at BEFORE UPDATE ON coach_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
