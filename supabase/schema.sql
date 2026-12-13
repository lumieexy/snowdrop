-- Snowdrop Learning: database schema and access rules (Supabase / Postgres).
-- Run once in the Supabase SQL editor. Every table has row-level security (RLS) on,
-- so the browser can only read what these policies allow, whatever the page code does.

create extension if not exists "pgcrypto";

-- One row per signed-in account. role: owner (you), tutor, or student.
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'tutor', 'student')),
  display_name text not null,
  created_at timestamptz not null default now()
);

-- Students are created by a tutor. Each student has a username and password;
-- students.auth_user_id links to the Supabase login that the tutor's sign-up creates.
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references profiles(id) on delete cascade,
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  username text not null unique,
  display_name text not null,
  created_at timestamptz not null default now()
);

-- Lessons written by you (owner) or by tutors for their own room.
create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  body jsonb not null default '{}'::jsonb,
  shared_publicly boolean not null default false,  -- owner's lessons: false means only granted tutors see it
  created_at timestamptz not null default now()
);

-- You choose which tutors may see your lessons.
create table if not exists lesson_access (
  lesson_id uuid references lessons(id) on delete cascade,
  tutor_id uuid references profiles(id) on delete cascade,
  primary key (lesson_id, tutor_id)
);

-- Quizzes and worksheets a tutor builds. questions holds per-topic counts and difficulty.
create table if not exists quizzes (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('quiz', 'worksheet', 'test', 'homework')),
  settings jsonb not null default '{}'::jsonb,   -- total questions, per-topic counts, difficulty
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- A quiz sent to one student. reveal: 'instant' (student sees right/wrong at once) or 'after_review'.
create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references quizzes(id) on delete cascade,
  tutor_id uuid not null references profiles(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  due_at timestamptz,
  reveal text not null default 'after_review' check (reveal in ('instant', 'after_review')),
  created_at timestamptz not null default now()
);

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references assignments(id) on delete cascade,
  answers jsonb not null default '[]'::jsonb,
  score integer,
  total integer,
  feedback text,
  reviewed boolean not null default false,
  submitted_at timestamptz not null default now()
);

-- Helpers: who is the signed-in user?
create or replace function is_owner() returns boolean language sql stable security definer as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'owner') $$;

create or replace function my_student_id() returns uuid language sql stable security definer as
$$ select id from students where auth_user_id = auth.uid() $$;

alter table profiles enable row level security;
alter table students enable row level security;
alter table lessons enable row level security;
alter table lesson_access enable row level security;
alter table quizzes enable row level security;
alter table assignments enable row level security;
alter table submissions enable row level security;

-- profiles: you can read your own; the owner can read all.
create policy profiles_read on profiles for select using (id = auth.uid() or is_owner());
create policy profiles_insert_self on profiles for insert with check (id = auth.uid() and role in ('tutor', 'student'));

-- students: a tutor manages their own students; a student reads their own record.
create policy students_tutor on students for all using (tutor_id = auth.uid()) with check (tutor_id = auth.uid());
create policy students_self_read on students for select using (auth_user_id = auth.uid());

-- lessons: the owner manages all lessons; a tutor reads a lesson only if the owner granted it.
create policy lessons_owner on lessons for all using (is_owner()) with check (is_owner());
create policy lessons_granted_read on lessons for select using (
  shared_publicly or exists (select 1 from lesson_access a where a.lesson_id = id and a.tutor_id = auth.uid())
);
create policy lessons_tutor_own on lessons for all using (author_id = auth.uid() and not is_owner()) with check (author_id = auth.uid());

-- lesson_access: only the owner changes who sees the lessons.
create policy lesson_access_owner on lesson_access for all using (is_owner()) with check (is_owner());
create policy lesson_access_read_own on lesson_access for select using (tutor_id = auth.uid());

-- quizzes: a tutor owns their quizzes.
create policy quizzes_tutor on quizzes for all using (tutor_id = auth.uid()) with check (tutor_id = auth.uid());

-- assignments: the tutor who sent it, and the student it was sent to.
create policy assignments_tutor on assignments for all using (tutor_id = auth.uid()) with check (tutor_id = auth.uid());
create policy assignments_student_read on assignments for select using (student_id = my_student_id());

-- submissions: the student writes their own; the tutor reads and reviews them.
create policy submissions_student on submissions for all using (
  exists (select 1 from assignments a where a.id = assignment_id and a.student_id = my_student_id())
) with check (
  exists (select 1 from assignments a where a.id = assignment_id and a.student_id = my_student_id())
);
create policy submissions_tutor on submissions for all using (
  exists (select 1 from assignments a where a.id = assignment_id and a.tutor_id = auth.uid())
) with check (
  exists (select 1 from assignments a where a.id = assignment_id and a.tutor_id = auth.uid())
);
