-- Mama & Me — Daily Guidance Engine
-- Generates 8 personalized items/day: 4 for mother, 4 for child.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

DO $enum$ BEGIN
  CREATE TYPE public.guidance_audience AS ENUM ('mother', 'child');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.mother_guidance_category AS ENUM (
    'health_tip', 'exercise', 'nutrition', 'mental_health'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.child_guidance_category AS ENUM (
    'development', 'bonding', 'educational', 'health_reminder'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.guidance_generation_source AS ENUM ('rules', 'ai', 'hybrid');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.notification_type AS ENUM (
    'system', 'reminder', 'milestone', 'vaccination', 'community',
    'subscription', 'coach', 'challenge'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.notification_channel AS ENUM ('in_app', 'push', 'email');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

-- Extend notification types (requires notification_type enum above)
ALTER TYPE public.notification_type ADD VALUE IF NOT EXISTS 'daily_guidance';

-- ---------------------------------------------------------------------------
-- guidance_content_catalog — curated recommendation library
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.guidance_content_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL,
  audience public.guidance_audience NOT NULL,
  mother_category public.mother_guidance_category,
  child_category public.child_guidance_category,
  life_stage TEXT,
  weeks_postpartum_min INT,
  weeks_postpartum_max INT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  priority INT NOT NULL DEFAULT 50,
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_premium BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT guidance_catalog_slug_not_blank CHECK (btrim(slug) <> ''),
  CONSTRAINT guidance_catalog_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT guidance_catalog_body_not_blank CHECK (btrim(body) <> ''),
  CONSTRAINT guidance_catalog_audience_category_match CHECK (
    (audience = 'mother' AND mother_category IS NOT NULL AND child_category IS NULL)
    OR (audience = 'child' AND child_category IS NOT NULL AND mother_category IS NULL)
  ),
  CONSTRAINT guidance_catalog_postpartum_range_valid CHECK (
    weeks_postpartum_min IS NULL
    OR weeks_postpartum_max IS NULL
    OR weeks_postpartum_min <= weeks_postpartum_max
  ),
  CONSTRAINT guidance_catalog_priority_range CHECK (priority BETWEEN 0 AND 100)
);

CREATE UNIQUE INDEX IF NOT EXISTS guidance_catalog_slug_uidx
  ON public.guidance_content_catalog (slug);

CREATE INDEX IF NOT EXISTS guidance_catalog_mother_lookup_idx
  ON public.guidance_content_catalog (mother_category, is_active)
  WHERE audience = 'mother' AND is_active = TRUE;

CREATE INDEX IF NOT EXISTS guidance_catalog_child_lookup_idx
  ON public.guidance_content_catalog (child_category, life_stage, is_active)
  WHERE audience = 'child' AND is_active = TRUE;

-- ---------------------------------------------------------------------------
-- daily_guidance_plans — one plan per user + child + calendar day
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.daily_guidance_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES public.children(id) ON DELETE CASCADE,
  guidance_date DATE NOT NULL DEFAULT CURRENT_DATE,
  generated_by public.guidance_generation_source NOT NULL DEFAULT 'rules',
  context_snapshot JSONB NOT NULL DEFAULT '{}'::JSONB,
  notification_scheduled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS daily_guidance_plans_user_child_date_uidx
  ON public.daily_guidance_plans (
    user_id,
    COALESCE(child_id, '00000000-0000-0000-0000-000000000000'::uuid),
    guidance_date
  );

CREATE INDEX IF NOT EXISTS daily_guidance_plans_user_date_idx
  ON public.daily_guidance_plans (user_id, guidance_date DESC);

-- ---------------------------------------------------------------------------
-- daily_guidance_items — 8 items per plan (4 mother + 4 child)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.daily_guidance_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.daily_guidance_plans(id) ON DELETE CASCADE,
  audience public.guidance_audience NOT NULL,
  mother_category public.mother_guidance_category,
  child_category public.child_guidance_category,
  catalog_id UUID REFERENCES public.guidance_content_catalog(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  score INT,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT daily_guidance_items_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT daily_guidance_items_body_not_blank CHECK (btrim(body) <> ''),
  CONSTRAINT daily_guidance_items_audience_category_match CHECK (
    (audience = 'mother' AND mother_category IS NOT NULL AND child_category IS NULL)
    OR (audience = 'child' AND child_category IS NOT NULL AND mother_category IS NULL)
  ),
  CONSTRAINT daily_guidance_items_completed_timestamp CHECK (
    is_completed = FALSE OR completed_at IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS daily_guidance_items_plan_idx
  ON public.daily_guidance_items (plan_id, sort_order);

CREATE UNIQUE INDEX IF NOT EXISTS daily_guidance_items_plan_mother_category_uidx
  ON public.daily_guidance_items (plan_id, mother_category)
  WHERE audience = 'mother' AND mother_category IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS daily_guidance_items_plan_child_category_uidx
  ON public.daily_guidance_items (plan_id, child_category)
  WHERE audience = 'child' AND child_category IS NOT NULL;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

DROP TRIGGER IF EXISTS guidance_catalog_set_updated_at ON public.guidance_content_catalog;
CREATE TRIGGER guidance_catalog_set_updated_at
  BEFORE UPDATE ON public.guidance_content_catalog
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS daily_guidance_plans_set_updated_at ON public.daily_guidance_plans;
CREATE TRIGGER daily_guidance_plans_set_updated_at
  BEFORE UPDATE ON public.daily_guidance_plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

ALTER TABLE public.guidance_content_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_guidance_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_guidance_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS guidance_catalog_select ON public.guidance_content_catalog;
CREATE POLICY guidance_catalog_select
  ON public.guidance_content_catalog FOR SELECT
  USING (is_active = TRUE);

DROP POLICY IF EXISTS daily_guidance_plans_all ON public.daily_guidance_plans;
CREATE POLICY daily_guidance_plans_all
  ON public.daily_guidance_plans FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS daily_guidance_items_all ON public.daily_guidance_items;
CREATE POLICY daily_guidance_items_all
  ON public.daily_guidance_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.daily_guidance_plans p
      WHERE p.id = plan_id AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.daily_guidance_plans p
      WHERE p.id = plan_id AND p.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Catalog seeds (representative library — expand over time)
-- ---------------------------------------------------------------------------

INSERT INTO public.guidance_content_catalog (
  slug, audience, mother_category, title, body, weeks_postpartum_min, weeks_postpartum_max, priority, tags
) VALUES
  ('pp-hydration', 'mother', 'health_tip', 'Stay hydrated',
   'Aim for 10–12 glasses of water if breastfeeding. Keep a bottle within reach during feeds.',
   0, 12, 80, ARRAY['breastfeeding', 'recovery']),
  ('pp-rest', 'mother', 'health_tip', 'Protect your rest',
   'Sleep when the baby sleeps when possible. Even 20-minute naps help tissue repair in early postpartum.',
   0, 8, 75, ARRAY['sleep', 'recovery']),
  ('pp-incision-care', 'mother', 'health_tip', 'Check your recovery signs',
   'Note bleeding, fever, or worsening pain. Contact your provider if you see heavy bleeding or foul odor.',
   0, 6, 70, ARRAY['recovery', 'cesarean']),
  ('pp-iron-foods', 'mother', 'nutrition', 'Iron-rich meals',
   'Include leafy greens, lentils, or lean red meat to replenish iron stores after delivery.',
   2, 16, 72, ARRAY['nutrition', 'recovery']),
  ('pp-protein-snacks', 'mother', 'nutrition', 'Protein at every meal',
   'Aim for 20–30g protein per meal to support healing and milk production if breastfeeding.',
   0, 12, 78, ARRAY['breastfeeding', 'nutrition']),
  ('pp-fiber', 'mother', 'nutrition', 'Gentle fiber boost',
   'Oats, prunes, and vegetables ease postpartum digestion. Increase fluids as you add fiber.',
   1, 10, 65, ARRAY['nutrition', 'digestion']),
  ('pp-kegels', 'mother', 'exercise', 'Pelvic floor reset',
   'Try 5-second Kegel holds, 10 reps, twice today. Stop if you feel pain or increased pressure.',
   2, 12, 85, ARRAY['pelvic_floor', 'recovery']),
  ('pp-walk', 'mother', 'exercise', 'Short recovery walk',
   'A 10–15 minute easy walk supports circulation and mood. Stop if you feel dizzy or heavy bleeding.',
   3, 16, 80, ARRAY['cardio', 'recovery']),
  ('pp-stretch', 'mother', 'exercise', 'Gentle upper-back stretch',
   'Roll shoulders back, interlace fingers behind you, hold 20 seconds. Eases nursing posture strain.',
   1, 24, 70, ARRAY['flexibility', 'posture']),
  ('pp-breathing', 'mother', 'mental_health', 'Two-minute calm breath',
   'Inhale 4 counts, exhale 6 counts, repeat for 2 minutes. Lowers cortisol and helps emotional regulation.',
   0, 52, 90, ARRAY['mindfulness', 'stress']),
  ('pp-gratitude', 'mother', 'mental_health', 'Name one win',
   'Write one thing that went well today — even small. It builds resilience during intense weeks.',
   0, 52, 75, ARRAY['mindfulness', 'mood']),
  ('pp-ask-help', 'mother', 'mental_health', 'Delegate one task',
   'Ask a partner or friend to handle one chore today. Accepting help is part of recovery.',
   0, 24, 68, ARRAY['support', 'mood'])
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.guidance_content_catalog (
  slug, audience, child_category, life_stage, title, body, priority, tags, action_url
) VALUES
  ('nb-skin-to-skin', 'child', 'bonding', 'newborn', 'Skin-to-skin time',
   'Hold baby chest-to-chest for 15–20 minutes. Regulates temperature and strengthens bonding.',
   90, ARRAY['bonding'], NULL),
  ('nb-tummy-time', 'child', 'development', 'newborn', 'Tummy time starter',
   '1–2 minutes supervised tummy time when awake builds neck strength. Increase gradually.',
   85, ARRAY['motor'], '/(app)/child/milestones'),
  ('nb-contrast', 'child', 'educational', 'newborn', 'High-contrast play',
   'Show black-and-white patterns 8–12 inches from face during alert periods to support vision development.',
   70, ARRAY['cognitive'], NULL),
  ('nb-diaper-check', 'child', 'health_reminder', 'newborn', 'Diaper & cord check',
   'Check diaper every 2–3 hours and keep cord stump dry. Call provider for redness or odor.',
   80, ARRAY['health'], NULL),
  ('inf-solid-readiness', 'child', 'educational', 'infant', 'Solid readiness signs',
   'Around 6 months look for head control, sitting with support, and interest in food.',
   75, ARRAY['nutrition'], '/(app)/nutrition'),
  ('inf-read-aloud', 'child', 'bonding', 'infant', 'Read aloud',
   '5 minutes of board books builds language pathways and connection.',
   82, ARRAY['language', 'bonding'], NULL),
  ('inf-mirror-play', 'child', 'development', 'infant', 'Mirror smiles',
   'Let baby study faces in a safe mirror — supports social development and self-awareness.',
   72, ARRAY['social'], NULL),
  ('inf-vaccine-prep', 'child', 'health_reminder', 'infant', 'Well-baby prep',
   'Note questions for your next pediatric visit. Track feeding and sleep patterns to share.',
   78, ARRAY['health'], '/(app)/child/vaccinations'),
  ('tod-pretend-play', 'child', 'development', 'toddler', 'Pretend play prompt',
   'Offer a cup and spoon for pretend feeding — supports cognitive and social skills.',
   80, ARRAY['cognitive'], NULL),
  ('tod-outdoor', 'child', 'bonding', 'toddler', 'Outdoor exploration',
   '15 minutes outside noticing birds, leaves, or textures builds curiosity and co-regulation.',
   85, ARRAY['bonding', 'sensory'], NULL),
  ('tod-counting', 'child', 'educational', 'toddler', 'Count together',
   'Count stairs or snacks up to 3. Early number exposure supports later math readiness.',
   70, ARRAY['cognitive'], NULL),
  ('tod-handwash', 'child', 'health_reminder', 'toddler', 'Hand-washing song',
   'Sing a 20-second song while washing hands before meals and after play.',
   75, ARRAY['health'], NULL),
  ('pre-colors', 'child', 'educational', 'preschool', 'Color hunt',
   'Find 3 red objects on a walk. Naming colors builds vocabulary and attention.',
   72, ARRAY['language'], NULL),
  ('pre-sharing', 'child', 'bonding', 'preschool', 'Practice turn-taking',
   'Use a timer for 2-minute turns with a toy. Narrate feelings to teach emotional vocabulary.',
   78, ARRAY['social', 'bonding'], NULL),
  ('pre-jump', 'child', 'development', 'preschool', 'Gross motor challenge',
   'Try hopping on one foot with support. Celebrate effort, not perfection.',
   74, ARRAY['motor'], '/(app)/child/milestones'),
  ('pre-sunscreen', 'child', 'health_reminder', 'preschool', 'Sun protection',
   'Apply broad-spectrum SPF before outdoor play. Reapply every 2 hours.',
   70, ARRAY['health'], NULL)
ON CONFLICT (slug) DO NOTHING;
