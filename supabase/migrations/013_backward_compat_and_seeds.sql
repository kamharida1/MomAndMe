-- Mama & Me — Backward-compatible views and seed catalog data

-- ---------------------------------------------------------------------------
-- Legacy view aliases for existing app / edge function code
-- ---------------------------------------------------------------------------

CREATE OR REPLACE VIEW public.vaccination_records AS
SELECT
  id,
  child_id,
  vaccine_name,
  scheduled_date,
  administered_date,
  dose_number,
  provider,
  notes,
  reminder_sent,
  created_at
FROM public.vaccinations
WHERE deleted_at IS NULL;

CREATE OR REPLACE VIEW public.exercise_challenges AS
SELECT
  id::TEXT AS id,
  title,
  description,
  category::TEXT AS category,
  difficulty::TEXT AS difficulty,
  duration_days,
  is_premium,
  image_url
FROM public.challenges
WHERE deleted_at IS NULL AND is_active = TRUE;

CREATE OR REPLACE VIEW public.challenge_enrollments AS
SELECT
  id,
  user_id,
  challenge_id::TEXT AS challenge_id,
  started_at,
  completed_at,
  current_day,
  streak_days
FROM public.challenge_progress
WHERE deleted_at IS NULL;

CREATE OR REPLACE VIEW public.mother_health_logs AS
SELECT
  id,
  mother_id AS user_id,
  logged_at,
  mood,
  sleep_hours,
  energy_level,
  pain_level,
  bleeding_level,
  notes,
  symptoms,
  created_at
FROM public.weight_logs
WHERE deleted_at IS NULL;

-- INSTEAD OF triggers for coach_sessions / coach_messages writes
CREATE OR REPLACE FUNCTION public.coach_sessions_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.ai_conversations;
BEGIN
  INSERT INTO public.ai_conversations (id, user_id, child_id, title, created_at, updated_at)
  VALUES (
    COALESCE(NEW.id, gen_random_uuid()),
    NEW.user_id,
    NEW.child_id,
    COALESCE(NEW.title, 'New conversation'),
    COALESCE(NEW.created_at, NOW()),
    COALESCE(NEW.updated_at, NOW())
  )
  RETURNING * INTO v_row;

  NEW.id := v_row.id;
  NEW.created_at := v_row.created_at;
  NEW.updated_at := v_row.updated_at;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.coach_messages_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.ai_messages;
BEGIN
  INSERT INTO public.ai_messages (id, conversation_id, role, content, created_at)
  VALUES (
    COALESCE(NEW.id, gen_random_uuid()),
    NEW.session_id,
    NEW.role::public.ai_message_role,
    NEW.content,
    COALESCE(NEW.created_at, NOW())
  )
  RETURNING * INTO v_row;

  NEW.id := v_row.id;
  NEW.created_at := v_row.created_at;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS coach_sessions_insert_trigger ON public.coach_sessions;
CREATE TRIGGER coach_sessions_insert_trigger
  INSTEAD OF INSERT ON public.coach_sessions
  FOR EACH ROW EXECUTE FUNCTION public.coach_sessions_insert();

DROP TRIGGER IF EXISTS coach_messages_insert_trigger ON public.coach_messages;
CREATE TRIGGER coach_messages_insert_trigger
  INSTEAD OF INSERT ON public.coach_messages
  FOR EACH ROW EXECUTE FUNCTION public.coach_messages_insert();

-- ---------------------------------------------------------------------------
-- Seed milestone templates (catalog)
-- ---------------------------------------------------------------------------

INSERT INTO public.milestones (
  catalog_code,
  title,
  description,
  life_stage,
  category,
  age_range_start_months,
  age_range_end_months,
  is_template,
  status
) VALUES
  ('motor_head_control', 'Lifts head during tummy time', 'Briefly lifts head when on stomach', 'newborn', 'motor', 0, 2, TRUE, 'pending'),
  ('motor_social_smile', 'Social smile', 'Smiles in response to your face or voice', 'newborn', 'social', 1, 3, TRUE, 'pending'),
  ('language_cooing', 'Cooing sounds', 'Makes vowel-like sounds', 'infant', 'language', 2, 4, TRUE, 'pending'),
  ('motor_rolls', 'Rolls over', 'Rolls from tummy to back or back to tummy', 'infant', 'motor', 4, 7, TRUE, 'pending'),
  ('motor_sits', 'Sits without support', 'Sits upright without help for several seconds', 'infant', 'motor', 6, 9, TRUE, 'pending'),
  ('language_babbling', 'Babbling', 'Repeats syllables like ba-ba or ma-ma', 'infant', 'language', 6, 10, TRUE, 'pending'),
  ('feeding_solids', 'Starts solids', 'Shows readiness signs for complementary feeding', 'infant', 'feeding', 5, 7, TRUE, 'pending')
ON CONFLICT (catalog_code) WHERE is_template = TRUE AND catalog_code IS NOT NULL DO NOTHING;

-- ---------------------------------------------------------------------------
-- Seed exercise challenges (catalog)
-- ---------------------------------------------------------------------------

INSERT INTO public.challenges (
  slug,
  title,
  description,
  category,
  difficulty,
  duration_days,
  is_premium,
  daily_tasks,
  sort_order
) VALUES
  (
    'postpartum-core-30',
    '30-Day Postpartum Core Recovery',
    'Gentle core restoration designed for new mothers.',
    'postpartum',
    'beginner',
    30,
    FALSE,
    '["Day 1: Diaphragmatic breathing","Day 2: Pelvic floor activation","Day 3: Gentle core engagement"]'::JSONB,
    1
  ),
  (
    'pelvic-floor-14',
    'Pelvic Floor Reset',
    'Two-week program focused on pelvic floor recovery.',
    'pelvic_floor',
    'beginner',
    14,
    TRUE,
    '["Day 1: Kegels + breathing coordination"]'::JSONB,
    2
  ),
  (
    'new-mom-walks-21',
    '21-Day Walking Challenge',
    'Build stamina with progressive daily walks.',
    'cardio',
    'beginner',
    21,
    FALSE,
    '["Day 1: 10-minute walk"]'::JSONB,
    3
  )
ON CONFLICT (slug) WHERE deleted_at IS NULL DO NOTHING;
