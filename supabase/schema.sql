-- supabase/schema.sql
-- Run this in the Supabase SQL Editor to create all tables for the student portal.

-- Users / student profiles
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  display_name text,
  photo_url text,
  role text not null default 'student',
  student_id text unique,
  programme text,
  year_of_study integer,
  created_at timestamptz default now()
);

-- Grades
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  unit_code text not null,
  unit_name text not null,
  grade text,
  credits integer default 3,
  semester text,
  created_at timestamptz default now()
);

-- Fees
create table if not exists public.fees (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  total_fees integer default 0,
  amount_paid integer default 0,
  due_date timestamptz,
  tuition integer default 0,
  activity_levy integer default 0,
  library_fee integer default 0,
  ict_levy integer default 0,
  payments jsonb default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(student_id)
);

-- Timetable
create table if not exists public.timetable (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  unit_code text not null,
  unit_name text not null,
  day text not null,
  time text not null,
  venue text,
  lecturer text,
  created_at timestamptz default now()
);

-- Deadlines
create table if not exists public.deadlines (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  due_date timestamptz not null,
  type text default 'admin',
  created_at timestamptz default now()
);

-- Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  priority text default 'normal',
  created_at timestamptz default now()
);

-- Units (available for registration)
create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  faculty text,
  credits integer default 3,
  level text,
  day text,
  time text,
  venue text,
  lecturer text,
  capacity integer default 40,
  enrolled integer default 0,
  prerequisites text[] default '{}',
  description text,
  created_at timestamptz default now()
);

-- Registrations
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  units jsonb default '[]'::jsonb,
  updated_at timestamptz default now(),
  unique(student_id)
);

-- Applications (letters, accommodation, transcripts, etc.)
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  type text not null,
  subtype text,
  status text default 'ready',
  title text not null,
  body text,
  created_at timestamptz default now()
);

-- Library books
create table if not exists public.library_books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  isbn text unique not null,
  category text,
  created_at timestamptz default now()
);

-- Borrowings
create table if not exists public.borrowings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  book_title text not null,
  author text not null,
  isbn text not null,
  borrowed_on timestamptz default now(),
  due_date timestamptz not null,
  returned boolean default false,
  created_at timestamptz default now()
);

-- Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text,
  read boolean default false,
  link text,
  created_at timestamptz default now()
);

-- Indexes for performance
create index if not exists idx_grades_student on public.grades(student_id);
create index if not exists idx_fees_student on public.fees(student_id);
create index if not exists idx_timetable_student on public.timetable(student_id);
create index if not exists idx_deadlines_student on public.deadlines(student_id);
create index if not exists idx_registrations_student on public.registrations(student_id);
create index if not exists idx_borrowings_student on public.borrowings(student_id);
create index if not exists idx_notifications_student on public.notifications(student_id);
create index if not exists idx_applications_student on public.applications(student_id);

-- Enable Row Level Security
alter table public.users enable row level security;
alter table public.grades enable row level security;
alter table public.fees enable row level security;
alter table public.timetable enable row level security;
alter table public.deadlines enable row level security;
alter table public.announcements enable row level security;
alter table public.units enable row level security;
alter table public.registrations enable row level security;
alter table public.applications enable row level security;
alter table public.library_books enable row level security;
alter table public.borrowings enable row level security;
alter table public.notifications enable row level security;

-- RLS Policies
drop policy if exists "Users can view own profile" on public.users;
create policy "Users can view own profile" on public.users
  for select using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

drop policy if exists "Users can view own grades" on public.grades;
create policy "Users can view own grades" on public.grades
  for select using (auth.uid() = student_id);

drop policy if exists "Users can view own fees" on public.fees;
create policy "Users can view own fees" on public.fees
  for select using (auth.uid() = student_id);

drop policy if exists "Users can view own timetable" on public.timetable;
create policy "Users can view own timetable" on public.timetable
  for select using (auth.uid() = student_id);

drop policy if exists "Users can view own deadlines" on public.deadlines;
create policy "Users can view own deadlines" on public.deadlines
  for select using (auth.uid() = student_id);

drop policy if exists "Anyone can view announcements" on public.announcements;
create policy "Anyone can view announcements" on public.announcements
  for select using (true);

drop policy if exists "Anyone can view units" on public.units;
create policy "Anyone can view units" on public.units
  for select using (true);

drop policy if exists "Users can manage own registrations" on public.registrations;
create policy "Users can manage own registrations" on public.registrations
  for all using (auth.uid() = student_id);

drop policy if exists "Users can view own applications" on public.applications;
create policy "Users can view own applications" on public.applications
  for select using (auth.uid() = student_id);

drop policy if exists "Anyone can view library books" on public.library_books;
create policy "Anyone can view library books" on public.library_books
  for select using (true);

drop policy if exists "Users can view own borrowings" on public.borrowings;
create policy "Users can view own borrowings" on public.borrowings
  for select using (auth.uid() = student_id);

drop policy if exists "Users can insert own borrowings" on public.borrowings;
create policy "Users can insert own borrowings" on public.borrowings
  for insert with check (auth.uid() = student_id);

drop policy if exists "Users can view own notifications" on public.notifications;
create policy "Users can view own notifications" on public.notifications
  for select using (auth.uid() = student_id);
