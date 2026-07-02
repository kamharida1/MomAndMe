-- Mama & Me — Demo world seed (personas + sample rows)
-- Prerequisites: create auth users with matching UUIDs (see scripts/seed-demo-auth-users.mjs)
-- Idempotent: safe to re-run

-- Demo user IDs (must match src/mock-data/personas.ts MOCK_IDS.mothers)
-- a1000001-0001-4001-8001-000000000001  maya.chen@demo.mamaandme.app
-- a1000001-0001-4001-8001-000000000002  amara.okafor@demo.mamaandme.app
-- a1000001-0001-4001-8001-000000000003  jessica.reed@demo.mamaandme.app
-- a1000001-0001-4001-8001-000000000004  elena.morales@demo.mamaandme.app
-- a1000001-0001-4001-8001-000000000005  sarah.kim@demo.mamaandme.app

DO $seed$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'a1000001-0001-4001-8001-000000000001') THEN
    RAISE NOTICE 'Skipping demo_world.sql — create demo auth users first (scripts/seed-demo-auth-users.mjs)';
    RETURN;
  END IF;
END
$seed$;

-- Profiles
INSERT INTO public.profiles (id, email, full_name, timezone, locale, onboarding_completed, subscription_tier)
VALUES
  ('a1000001-0001-4001-8001-000000000001', 'maya.chen@demo.mamaandme.app', 'Maya Chen', 'America/Los_Angeles', 'en', TRUE, 'premium'),
  ('a1000001-0001-4001-8001-000000000002', 'amara.okafor@demo.mamaandme.app', 'Amara Okafor', 'America/New_York', 'en', TRUE, 'family'),
  ('a1000001-0001-4001-8001-000000000003', 'jessica.reed@demo.mamaandme.app', 'Jessica Reed', 'America/Chicago', 'en', TRUE, 'family'),
  ('a1000001-0001-4001-8001-000000000004', 'elena.morales@demo.mamaandme.app', 'Elena Morales', 'America/Denver', 'en', TRUE, 'premium'),
  ('a1000001-0001-4001-8001-000000000005', 'sarah.kim@demo.mamaandme.app', 'Sarah Kim', 'America/Los_Angeles', 'en', TRUE, 'free')
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  subscription_tier = EXCLUDED.subscription_tier,
  onboarding_completed = EXCLUDED.onboarding_completed,
  updated_at = NOW();

-- Mothers
INSERT INTO public.mothers (id, delivery_type, breastfeeding_status, weeks_postpartum, pre_pregnancy_weight_kg, current_weight_kg, height_cm)
VALUES
  ('a1000001-0001-4001-8001-000000000001', 'vaginal', 'exclusive', 2, 62, 68.5, 165),
  ('a1000001-0001-4001-8001-000000000002', 'cesarean', 'mixed', 30, 70, 72.2, 172),
  ('a1000001-0001-4001-8001-000000000003', 'vaginal', 'not_applicable', NULL, 68, 71, 168),
  ('a1000001-0001-4001-8001-000000000004', 'vaginal', 'mixed', 8, 64, 67.8, 160),
  ('a1000001-0001-4001-8001-000000000005', 'vaginal', 'exclusive', 20, 58, 61.5, 163)
ON CONFLICT (id) DO UPDATE SET
  delivery_type = EXCLUDED.delivery_type,
  breastfeeding_status = EXCLUDED.breastfeeding_status,
  weeks_postpartum = EXCLUDED.weeks_postpartum,
  current_weight_kg = EXCLUDED.current_weight_kg,
  updated_at = NOW();

-- Children (ages: newborn, premature twins, toddler, school age, teen, infant, preschooler)
INSERT INTO public.children (id, user_id, name, birth_date, gender, birth_weight_kg, birth_height_cm, birth_head_circumference_cm, notes)
VALUES
  ('c1000001-0001-4001-8001-000000000001', 'a1000001-0001-4001-8001-000000000001', 'Aria', CURRENT_DATE - 17, 'female', 3.42, 49.5, 34.2, 'First child · healthy term newborn'),
  ('c1000001-0001-4001-8001-000000000002', 'a1000001-0001-4001-8001-000000000002', 'Noah', CURRENT_DATE - INTERVAL '7 months 3 days', 'male', 1.85, 42.0, 29.5, 'Twin A · born at 32 weeks · NICU 4 weeks'),
  ('c1000001-0001-4001-8001-000000000003', 'a1000001-0001-4001-8001-000000000002', 'Nora', CURRENT_DATE - INTERVAL '7 months 3 days', 'female', 1.72, 41.2, 29.0, 'Twin B · born at 32 weeks · NICU 5 weeks'),
  ('c1000001-0001-4001-8001-000000000004', 'a1000001-0001-4001-8001-000000000003', 'Liam', CURRENT_DATE - INTERVAL '2 years 1 month', 'male', 3.55, 51.0, 35.0, 'Toddler · very active'),
  ('c1000001-0001-4001-8001-000000000005', 'a1000001-0001-4001-8001-000000000003', 'Sophie', CURRENT_DATE - INTERVAL '6 years 3 months', 'female', 3.28, 50.2, 34.5, 'School age · loves reading'),
  ('c1000001-0001-4001-8001-000000000006', 'a1000001-0001-4001-8001-000000000003', 'Jordan', CURRENT_DATE - INTERVAL '16 years 4 months', 'male', 3.61, 52.0, 35.5, 'Teen · driving permit this year'),
  ('c1000001-0001-4001-8001-000000000007', 'a1000001-0001-4001-8001-000000000004', 'Mila', CURRENT_DATE - INTERVAL '2 months 20 days', 'female', 3.18, 48.8, 33.8, 'Second child · cluster feeding phase'),
  ('c1000001-0001-4001-8001-000000000008', 'a1000001-0001-4001-8001-000000000004', 'Ethan', CURRENT_DATE - INTERVAL '4 years 6 months', 'male', 3.45, 50.5, 34.8, 'Preschooler · bilingual household')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  birth_date = EXCLUDED.birth_date,
  notes = EXCLUDED.notes,
  updated_at = NOW();

-- Subscriptions
INSERT INTO public.subscriptions (user_id, provider, external_customer_id, tier, status, started_at)
VALUES
  ('a1000001-0001-4001-8001-000000000001', 'revenuecat', 'rc_maya_premium', 'premium', 'active', NOW() - INTERVAL '12 months'),
  ('a1000001-0001-4001-8001-000000000002', 'revenuecat', 'rc_amara_family', 'family', 'active', NOW() - INTERVAL '20 months'),
  ('a1000001-0001-4001-8001-000000000003', 'revenuecat', 'rc_jessica_family', 'family', 'active', NOW() - INTERVAL '3 years'),
  ('a1000001-0001-4001-8001-000000000004', 'revenuecat', 'rc_elena_premium', 'premium', 'active', NOW() - INTERVAL '2 years')
ON CONFLICT DO NOTHING;

-- Sample community posts
INSERT INTO public.community_posts (id, user_id, content, category, likes_count, comments_count)
VALUES
  ('d1000001-0001-4001-8001-000000000001', 'a1000001-0001-4001-8001-000000000001', 'First week home and feeling overwhelmed. Any tips for establishing a routine with a newborn?', 'newborn', 24, 2),
  ('d1000001-0001-4001-8001-000000000002', 'a1000001-0001-4001-8001-000000000002', 'NICU graduate twins — how do you manage synchronized feeds?', 'newborn', 31, 3),
  ('d1000001-0001-4001-8001-000000000003', 'a1000001-0001-4001-8001-000000000003', 'Teen starting drivers ed and sleep has gotten worse. Anyone else?', 'mental_health', 18, 1)
ON CONFLICT (id) DO NOTHING;

-- Sample in-app notifications
INSERT INTO public.notifications (id, user_id, title, body, type, channel, action_url, is_read)
VALUES
  ('n1000001-0001-4001-8001-000000000001', 'a1000001-0001-4001-8001-000000000001', 'Milestone approaching', 'Aria may be ready for supported sitting soon.', 'milestone', 'in_app', '/(app)/(tabs)/child', FALSE),
  ('n1000001-0001-4001-8001-000000000002', 'a1000001-0001-4001-8001-000000000002', 'Vaccine reminder', 'Twin wellness visit coming up next week.', 'vaccination', 'in_app', '/(app)/child/vaccinations', FALSE),
  ('n1000001-0001-4001-8001-000000000003', 'a1000001-0001-4001-8001-000000000003', 'Coach tip', 'Try a wind-down routine before bed with your teen.', 'coach', 'in_app', '/(app)/(tabs)/coach', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Note: volumetric history (growth, sleep, feeding, exercise logs, AI messages)
-- is generated client-side via src/mock-data/MOCK_WORLD for performance.
-- Use the mobile app seedIfEmpty() flows or extend this file for full SQL bulk loads.
