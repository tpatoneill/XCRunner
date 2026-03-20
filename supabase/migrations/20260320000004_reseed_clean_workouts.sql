-- Drop the unique name index (workouts can share names like "Easy Run")
DROP INDEX IF EXISTS workouts_builtin_name_uidx;

-- Clear old seeded workouts
DELETE FROM workouts WHERE is_builtin = true;

-- Reseed with clean names
-- VARSITY Wk 1-2
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '40–45 min',  6,  'Boys 7:00–7:15/mi · Girls 7:30–7:45/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '60 min',     8,  'Boys 7:30/mi · Girls 8:00/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '12 min + 10 min cooldown', 2, 'Boys 6:00/mi · Girls 7:15/mi', '12 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- VARSITY Wk 3-4
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '45–50 min',  7,  'Boys 7:00–7:15/mi · Girls 7:30–7:45/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '65 min',     9,  'Boys 7:30/mi · Girls 8:00/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '15 min + 10 min cooldown', 3, 'Boys 6:00/mi · Girls 7:15/mi', '15 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- VARSITY Wk 5-6
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '45–50 min',  7,  'Boys 7:00–7:15/mi · Girls 7:30–7:45/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '70 min',    10,  'Boys 7:30/mi · Girls 8:00/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '15–18 min + 10 min cooldown', 3, 'Boys 6:00/mi · Girls 7:15/mi', '15–18 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- VARSITY Wk 7-8
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '50–55 min',  8,  'Boys 7:00–7:15/mi · Girls 7:30–7:45/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '75 min',    10,  'Boys 7:30/mi · Girls 8:00/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '18–20 min + 10 min cooldown', 3, 'Boys 6:00/mi · Girls 7:15/mi', '18–20 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- VARSITY Wk 9-10
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '50–55 min',  8,  'Boys 7:00–7:15/mi · Girls 7:30–7:45/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '75 min',    10,  'Boys 7:30/mi · Girls 8:00/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '18–20 min + 10 min cooldown', 3, 'Boys 6:00/mi · Girls 7:15/mi', '18–20 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- JV Wk 1-2
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '30–35 min',  4,  'Boys 7:30–7:45/mi · Girls 8:00–8:15/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '45 min',     6,  'Boys 8:00/mi · Girls 8:30/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '12 min + 10 min cooldown', 2, 'Boys 6:30/mi · Girls 7:45/mi', '12 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- JV Wk 3-4
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '35–40 min',  5,  'Boys 7:30–7:45/mi · Girls 8:00–8:15/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '50 min',     6,  'Boys 8:00/mi · Girls 8:30/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '15 min + 10 min cooldown', 2, 'Boys 6:30/mi · Girls 7:45/mi', '15 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- JV Wk 5-6
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '35–40 min',  5,  'Boys 7:30–7:45/mi · Girls 8:00–8:15/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '55 min',     7,  'Boys 8:00/mi · Girls 8:30/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '18 min + 10 min cooldown', 3, 'Boys 6:30/mi · Girls 7:45/mi', '18 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- JV Wk 7-8
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '40–45 min',  6,  'Boys 7:30–7:45/mi · Girls 8:00–8:15/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '60 min',     8,  'Boys 8:00/mi · Girls 8:30/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '20 min + 10 min cooldown', 3, 'Boys 6:30/mi · Girls 7:45/mi', '20 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- JV Wk 9-10
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '40–45 min',  6,  'Boys 7:30–7:45/mi · Girls 8:00–8:15/mi',  'Comfortable conversational pace',  '#185FA5', true),
('Long Run',  'long',  '60 min',     8,  'Boys 8:00/mi · Girls 8:30/mi',             'Steady effort, slower than base pace',  '#854F0B', true),
('Tempo Run', 'tempo', '20 min + 10 min cooldown', 3, 'Boys 6:30/mi · Girls 7:45/mi', '20 min at tempo pace, then 10 min cooldown jog', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- NOVICE Wk 1-2
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '15–20 min',  2,  'Conversational pace',     'Comfortable effort · You should be able to talk',  '#185FA5', true),
('Long Run',  'long',  '25 min',     3,  'Slower than base pace',   'Go slower than your normal easy pace',  '#854F0B', true),
('Tempo Run', 'tempo', '5 min tempo + 5 min easy', 1, 'Faster than base pace', '5 min at tempo, then 5 min at base pace', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- NOVICE Wk 3-4
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '15–20 min',  2,  'Conversational pace',     'Comfortable effort · You should be able to talk',  '#185FA5', true),
('Long Run',  'long',  '25 min',     3,  'Slower than base pace',   'Go slower than your normal easy pace',  '#854F0B', true),
('Tempo Run', 'tempo', '5 min tempo + 5 min easy', 1, 'Faster than base pace', '5 min at tempo, then 5 min at base pace', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- NOVICE Wk 5-6
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '20–25 min',  3,  'Conversational pace',     'Comfortable effort · You should be able to talk',  '#185FA5', true),
('Long Run',  'long',  '30 min',     4,  'Slower than base pace',   'Go slower than your normal easy pace',  '#854F0B', true),
('Tempo Run', 'tempo', '10 min tempo + 5 min easy', 2, 'Faster than base pace', '10 min at tempo, then 5 min cooldown at base pace', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- NOVICE Wk 7-8
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '20–25 min',  3,  'Conversational pace',     'Comfortable effort · You should be able to talk',  '#185FA5', true),
('Long Run',  'long',  '30 min',     4,  'Slower than base pace',   'Go slower than your normal easy pace',  '#854F0B', true),
('Tempo Run', 'tempo', '10 min tempo + 5 min easy', 2, 'Faster than base pace', '10 min at tempo, then 5 min cooldown at base pace', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);

-- NOVICE Wk 9-10
INSERT INTO workouts (name, type, duration, distance, pace, notes, color, is_builtin) VALUES
('Easy Run',  'base',  '20–25 min',  3,  'Conversational pace',     'Comfortable effort · You should be able to talk',  '#185FA5', true),
('Long Run',  'long',  '35 min',     4,  'Slower than base pace',   'Go slower than your normal easy pace',  '#854F0B', true),
('Tempo Run', 'tempo', '10 min tempo + 5 min easy', 2, 'Faster than base pace', '10 min at tempo, then 5 min cooldown at base pace', '#A32D2D', true),
('Rest Day',  'rest',  'Off',        0,  NULL, 'Full rest · Hydrate and stretch', '#888780', true);
