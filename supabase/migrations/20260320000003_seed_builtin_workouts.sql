-- Migration: Seed built-in workouts and add public SELECT policy
-- Idempotent: uses ON CONFLICT DO NOTHING keyed on (name, is_builtin)
-- All built-in workouts have profile_id = NULL and is_builtin = true

-- ============================================================
-- 1. RLS policy: anyone (authenticated + anon) can read built-in workouts
-- ============================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename  = 'workouts'
      AND policyname = 'builtin_workouts_public_select'
  ) THEN
    CREATE POLICY builtin_workouts_public_select
      ON public.workouts
      FOR SELECT
      TO authenticated, anon
      USING (is_builtin = true);
  END IF;
END
$$;

-- ============================================================
-- 2. Seed all 60 built-in workouts
--    Conflict target: (name) WHERE is_builtin = true
--    Requires a unique index — created here if absent.
-- ============================================================

-- Unique index so ON CONFLICT has a concrete target
CREATE UNIQUE INDEX IF NOT EXISTS workouts_builtin_name_uidx
  ON public.workouts (name)
  WHERE is_builtin = true;

INSERT INTO public.workouts
  (profile_id, is_builtin, name, type, duration, distance, pace, notes, color)
VALUES

  -- ============================================================
  -- VARSITY (Group 1) — 35-55 miles/week
  -- ============================================================

  -- Weeks 1/2
  (NULL, true, 'V Base Run (Wk 1-2)',  'base',  '40-45 min',               6, 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi', 'Easy conversational pace. Build your aerobic base.',                '#185FA5'),
  (NULL, true, 'V Long Run (Wk 1-2)',  'long',  '60 min',                  8, 'Boys 7:30/mi, Girls 8:00/mi',           'Steady effort, slower than base pace. Saturday run.',              '#854F0B'),
  (NULL, true, 'V Tempo Run (Wk 1-2)', 'tempo', '12 min tempo + 10 min CD',2, 'Boys 6:00/mi, Girls 7:15/mi',           '12 minutes at tempo pace, then 10 minute cooldown jog.',           '#A32D2D'),
  (NULL, true, 'Rest Day',             'rest',  'Off',                     0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 3/4
  (NULL, true, 'V Base Run (Wk 3-4)',  'base',  '45-50 min',               7, 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi', 'Easy conversational pace. Increasing volume.',                     '#185FA5'),
  (NULL, true, 'V Long Run (Wk 3-4)',  'long',  '65 min',                  9, 'Boys 7:30/mi, Girls 8:00/mi',           'Steady effort, slower than base pace.',                             '#854F0B'),
  (NULL, true, 'V Tempo Run (Wk 3-4)', 'tempo', '15 min tempo + 10 min CD',3, 'Boys 6:00/mi, Girls 7:15/mi',           '15 minutes at tempo pace, then 10 minute cooldown jog.',           '#A32D2D'),
  (NULL, true, 'V Rest Day (Wk 3-4)',  'rest',  'Off',                     0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 5/6
  (NULL, true, 'V Base Run (Wk 5-6)',  'base',  '45-50 min',               7, 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi', 'Easy conversational pace. Maintaining volume.',                    '#185FA5'),
  (NULL, true, 'V Long Run (Wk 5-6)',  'long',  '70 min',                 10, 'Boys 7:30/mi, Girls 8:00/mi',           'Longest long run block. Stay steady.',                             '#854F0B'),
  (NULL, true, 'V Tempo Run (Wk 5-6)', 'tempo', '15-18 min tempo + 10 min CD', 3, 'Boys 6:00/mi, Girls 7:15/mi',      '15-18 minutes at tempo pace, then 10 minute cooldown.',            '#A32D2D'),
  (NULL, true, 'V Rest Day (Wk 5-6)',  'rest',  'Off',                     0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 7/8
  (NULL, true, 'V Base Run (Wk 7-8)',  'base',  '50-55 min',               8, 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi', 'Peak volume base runs.',                                           '#185FA5'),
  (NULL, true, 'V Long Run (Wk 7-8)',  'long',  '75 min',                 10, 'Boys 7:30/mi, Girls 8:00/mi',           'Peak long run. Stay controlled.',                                  '#854F0B'),
  (NULL, true, 'V Tempo Run (Wk 7-8)', 'tempo', '18-20 min tempo + 10 min CD', 3, 'Boys 6:00/mi, Girls 7:15/mi',      '18-20 minutes at tempo pace, then 10 minute cooldown.',            '#A32D2D'),
  (NULL, true, 'V Rest Day (Wk 7-8)',  'rest',  'Off',                     0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 9/10
  (NULL, true, 'V Base Run (Wk 9-10)',  'base',  '50-55 min',              8, 'Boys 7:00-7:15/mi, Girls 7:30-7:45/mi', 'Maintain peak volume into August.',                                '#185FA5'),
  (NULL, true, 'V Long Run (Wk 9-10)',  'long',  '75 min',                10, 'Boys 7:30/mi, Girls 8:00/mi',           'Final long run block before August workouts.',                     '#854F0B'),
  (NULL, true, 'V Tempo Run (Wk 9-10)', 'tempo', '18-20 min tempo + 10 min CD', 3, 'Boys 6:00/mi, Girls 7:15/mi',     '18-20 minutes at tempo pace, then 10 minute cooldown.',            '#A32D2D'),
  (NULL, true, 'V Rest Day (Wk 9-10)',  'rest',  'Off',                    0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- ============================================================
  -- JV (Group 2) — 30-45 miles/week
  -- ============================================================

  -- Weeks 1/2
  (NULL, true, 'JV Base Run (Wk 1-2)',  'base',  '30-35 min',              4, 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi', 'Easy conversational pace. Build your base.',                       '#185FA5'),
  (NULL, true, 'JV Long Run (Wk 1-2)',  'long',  '45 min',                 6, 'Boys 8:00/mi, Girls 8:30/mi',           'Steady effort, slower than base pace.',                             '#854F0B'),
  (NULL, true, 'JV Tempo Run (Wk 1-2)', 'tempo', '12 min tempo + 10 min CD',2, 'Boys 6:30/mi, Girls 7:45/mi',          '12 minutes at tempo pace, then 10 minute cooldown.',               '#A32D2D'),
  (NULL, true, 'JV Rest Day (Wk 1-2)',  'rest',  'Off',                    0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 3/4
  (NULL, true, 'JV Base Run (Wk 3-4)',  'base',  '35-40 min',              5, 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi', 'Easy conversational pace. Increasing volume.',                     '#185FA5'),
  (NULL, true, 'JV Long Run (Wk 3-4)',  'long',  '50 min',                 6, 'Boys 8:00/mi, Girls 8:30/mi',           'Steady effort, slower than base pace.',                             '#854F0B'),
  (NULL, true, 'JV Tempo Run (Wk 3-4)', 'tempo', '15 min tempo + 10 min CD',2, 'Boys 6:30/mi, Girls 7:45/mi',          '15 minutes at tempo pace, then 10 minute cooldown.',               '#A32D2D'),
  (NULL, true, 'JV Rest Day (Wk 3-4)',  'rest',  'Off',                    0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 5/6
  (NULL, true, 'JV Base Run (Wk 5-6)',  'base',  '35-40 min',              5, 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi', 'Easy conversational pace.',                                        '#185FA5'),
  (NULL, true, 'JV Long Run (Wk 5-6)',  'long',  '55 min',                 7, 'Boys 8:00/mi, Girls 8:30/mi',           'Building long run endurance.',                                     '#854F0B'),
  (NULL, true, 'JV Tempo Run (Wk 5-6)', 'tempo', '18 min tempo + 10 min CD',3, 'Boys 6:30/mi, Girls 7:45/mi',          '18 minutes at tempo pace, then 10 minute cooldown.',               '#A32D2D'),
  (NULL, true, 'JV Rest Day (Wk 5-6)',  'rest',  'Off',                    0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 7/8
  (NULL, true, 'JV Base Run (Wk 7-8)',  'base',  '40-45 min',              6, 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi', 'Peak volume base runs.',                                           '#185FA5'),
  (NULL, true, 'JV Long Run (Wk 7-8)',  'long',  '60 min',                 8, 'Boys 8:00/mi, Girls 8:30/mi',           'Peak long run distance.',                                          '#854F0B'),
  (NULL, true, 'JV Tempo Run (Wk 7-8)', 'tempo', '20 min tempo + 10 min CD',3, 'Boys 6:30/mi, Girls 7:45/mi',          '20 minutes at tempo pace, then 10 minute cooldown.',               '#A32D2D'),
  (NULL, true, 'JV Rest Day (Wk 7-8)',  'rest',  'Off',                    0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 9/10
  (NULL, true, 'JV Base Run (Wk 9-10)',  'base',  '40-45 min',             6, 'Boys 7:30-7:45/mi, Girls 8:00-8:15/mi', 'Maintain peak volume into August.',                               '#185FA5'),
  (NULL, true, 'JV Long Run (Wk 9-10)',  'long',  '60 min',                8, 'Boys 8:00/mi, Girls 8:30/mi',           'Final long run block.',                                            '#854F0B'),
  (NULL, true, 'JV Tempo Run (Wk 9-10)', 'tempo', '20 min tempo + 10 min CD',3, 'Boys 6:30/mi, Girls 7:45/mi',         '20 minutes at tempo pace, then 10 minute cooldown.',               '#A32D2D'),
  (NULL, true, 'JV Rest Day (Wk 9-10)',  'rest',  'Off',                   0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- ============================================================
  -- NOVICE (Group 3) — 15-25 miles/week
  -- ============================================================

  -- Weeks 1/2
  (NULL, true, 'N Base Run (Wk 1-2)',  'base',  '15-20 min',               2, 'Conversational pace',                    'Easy effort — you should be able to talk comfortably.',            '#185FA5'),
  (NULL, true, 'N Long Run (Wk 1-2)',  'long',  '25 min',                  3, 'Slower than base pace',                  'Go slower than your normal easy pace. Build endurance.',           '#854F0B'),
  (NULL, true, 'N Tempo Run (Wk 1-2)', 'tempo', '5 min tempo + 5 min base',1, 'Faster than base, then back to base',   '5 min at tempo (faster than base), then 5 min at base pace.',     '#A32D2D'),
  (NULL, true, 'N Rest Day (Wk 1-2)',  'rest',  'Off',                     0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 3/4
  (NULL, true, 'N Base Run (Wk 3-4)',  'base',  '15-20 min',               2, 'Conversational pace',                    'Easy effort — you should be able to talk comfortably.',            '#185FA5'),
  (NULL, true, 'N Long Run (Wk 3-4)',  'long',  '25 min',                  3, 'Slower than base pace',                  'Go slower than your normal easy pace.',                            '#854F0B'),
  (NULL, true, 'N Tempo Run (Wk 3-4)', 'tempo', '5 min tempo + 5 min base',1, 'Faster than base, then back to base',   '5 min at tempo, then 5 min at base pace.',                        '#A32D2D'),
  (NULL, true, 'N Rest Day (Wk 3-4)',  'rest',  'Off',                     0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 5/6
  (NULL, true, 'N Base Run (Wk 5-6)',  'base',  '20-25 min',               3, 'Conversational pace',                    'Increasing duration. Stay comfortable.',                           '#185FA5'),
  (NULL, true, 'N Long Run (Wk 5-6)',  'long',  '30 min',                  4, 'Slower than base pace',                  'Building long run endurance.',                                     '#854F0B'),
  (NULL, true, 'N Tempo Run (Wk 5-6)', 'tempo', '10 min tempo + 5 min base',2, 'Faster than base, then back to base',  '10 min at tempo, then 5 min cooldown at base pace.',               '#A32D2D'),
  (NULL, true, 'N Rest Day (Wk 5-6)',  'rest',  'Off',                     0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 7/8
  (NULL, true, 'N Base Run (Wk 7-8)',  'base',  '20-25 min',               3, 'Conversational pace',                    'Maintaining increased volume.',                                    '#185FA5'),
  (NULL, true, 'N Long Run (Wk 7-8)',  'long',  '30 min',                  4, 'Slower than base pace',                  'Maintaining long run distance.',                                   '#854F0B'),
  (NULL, true, 'N Tempo Run (Wk 7-8)', 'tempo', '10 min tempo + 5 min base',2, 'Faster than base, then back to base',  '10 min at tempo, then 5 min cooldown at base pace.',               '#A32D2D'),
  (NULL, true, 'N Rest Day (Wk 7-8)',  'rest',  'Off',                     0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780'),

  -- Weeks 9/10
  (NULL, true, 'N Base Run (Wk 9-10)',  'base',  '20-25 min',              3, 'Conversational pace',                    'Final base block before August workouts.',                         '#185FA5'),
  (NULL, true, 'N Long Run (Wk 9-10)',  'long',  '35 min',                 4, 'Slower than base pace',                  'Longest novice long run. Stay controlled.',                        '#854F0B'),
  (NULL, true, 'N Tempo Run (Wk 9-10)', 'tempo', '10 min tempo + 5 min base',2, 'Faster than base, then back to base', '10 min at tempo, then 5 min cooldown at base pace.',               '#A32D2D'),
  (NULL, true, 'N Rest Day (Wk 9-10)',  'rest',  'Off',                    0, NULL,                                    'Full rest. Hydrate and stretch.',                                   '#888780')

ON CONFLICT (name) WHERE is_builtin = true
DO NOTHING;
