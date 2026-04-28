-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ─── TOPICS ────────────────────────────────────────────────────────────────

create type topic_category as enum (
  'business',
  'storytelling',
  'current_events',
  'persuasion',
  'impromptu'
);

create table topics (
  id          uuid primary key default gen_random_uuid(),
  category    topic_category not null,
  text        text not null
);

-- All authenticated users can read topics; no client writes
alter table topics enable row level security;
create policy "topics are readable by authenticated users"
  on topics for select
  to authenticated
  using (true);

-- ─── FLUFF WORDS ───────────────────────────────────────────────────────────

create table fluff_words (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  word        text not null,
  is_default  boolean not null default false,
  unique (user_id, word)
);

alter table fluff_words enable row level security;

-- Anyone can read global defaults (user_id IS NULL)
create policy "default fluff words are readable by authenticated users"
  on fluff_words for select
  to authenticated
  using (user_id is null);

-- Users can read, insert, and delete their own custom fluff words
create policy "users can read their own fluff words"
  on fluff_words for select
  to authenticated
  using (user_id = auth.uid());

create policy "users can insert their own fluff words"
  on fluff_words for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "users can delete their own fluff words"
  on fluff_words for delete
  to authenticated
  using (user_id = auth.uid());

-- ─── SESSIONS ──────────────────────────────────────────────────────────────

create type letter_grade as enum ('A', 'B', 'C', 'D', 'F');

create table sessions (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  topic             text not null,
  category          topic_category not null,
  duration_seconds  integer not null check (duration_seconds > 0),
  score             integer not null check (score >= 0 and score <= 100),
  letter_grade      letter_grade not null,
  transcript        text not null default '',
  fluff_events      jsonb not null default '[]',
  created_at        timestamptz not null default now()
);

alter table sessions enable row level security;

create policy "users can read their own sessions"
  on sessions for select
  to authenticated
  using (user_id = auth.uid());

create policy "users can insert their own sessions"
  on sessions for insert
  to authenticated
  with check (user_id = auth.uid());

-- ─── SEED: DEFAULT FLUFF WORDS ─────────────────────────────────────────────

insert into fluff_words (user_id, word, is_default) values
  (null, 'um', true),
  (null, 'uh', true),
  (null, 'like', true),
  (null, 'you know', true),
  (null, 'basically', true),
  (null, 'literally', true),
  (null, 'actually', true),
  (null, 'right', true),
  (null, 'kind of', true),
  (null, 'sort of', true),
  (null, 'i mean', true);

-- ─── SEED: TOPICS ──────────────────────────────────────────────────────────

insert into topics (category, text) values
  -- Business
  ('business', 'Describe a time you had to persuade a skeptical colleague.'),
  ('business', 'What is the most important quality in a leader?'),
  ('business', 'Explain a complex idea from your field to a non-expert.'),
  ('business', 'What does success look like in five years for your organization?'),
  ('business', 'Describe a failure you learned from professionally.'),

  -- Storytelling
  ('storytelling', 'Tell the story of a moment that changed how you see the world.'),
  ('storytelling', 'Describe a journey — literal or figurative — that shaped who you are.'),
  ('storytelling', 'Tell about a time you were completely out of your element.'),
  ('storytelling', 'Describe the most memorable conversation you have ever had.'),
  ('storytelling', 'Tell a story about a risk that paid off.'),

  -- Current Events
  ('current_events', 'What is the most important challenge facing your community right now?'),
  ('current_events', 'How is technology changing the way people communicate?'),
  ('current_events', 'What does civic responsibility mean to you in practice?'),
  ('current_events', 'Argue for or against a recent policy change you care about.'),
  ('current_events', 'What is one thing most people misunderstand about a current issue?'),

  -- Persuasion
  ('persuasion', 'Convince your audience to adopt one habit that changed your life.'),
  ('persuasion', 'Make the case for an unpopular opinion you genuinely hold.'),
  ('persuasion', 'Persuade someone to read the last great book you finished.'),
  ('persuasion', 'Argue that a commonly accepted idea is actually wrong.'),
  ('persuasion', 'Make the case for why your city or town deserves more attention.'),

  -- Impromptu
  ('impromptu', 'If you could have dinner with anyone in history, who and why?'),
  ('impromptu', 'What is something you know a lot about that surprises people?'),
  ('impromptu', 'Describe your ideal day from start to finish.'),
  ('impromptu', 'What is the best advice you have ever received?'),
  ('impromptu', 'If you had to teach a class on anything, what would it be?');
