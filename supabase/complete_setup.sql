-- ==============================================================================
-- LEARNOVA: Complete Single-Institute Coaching & Learning Cloud
-- ALL-IN-ONE SUPABASE MIGRATION SCRIPT (MULTI-PROJECT COMPATIBLE)
-- Uses dedicated "learnova_" table prefix to safely share a single Supabase project
-- without colliding with or touching existing project tables (e.g. profiles, users).
-- ==============================================================================

-- 0. Enable PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. CORE LMS & USER TABLES
-- ==============================================================================

-- 1. LEARNOVA PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.learnova_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'teacher', 'student')) DEFAULT 'student',
  full_name TEXT NOT NULL,
  phone_number VARCHAR(20) NOT NULL UNIQUE,
  email TEXT,
  avatar_url TEXT,
  registration_date TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  account_status VARCHAR(20) NOT NULL CHECK (account_status IN ('active', 'disabled')) DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_profiles_phone ON public.learnova_profiles(phone_number);
CREATE INDEX IF NOT EXISTS idx_ln_profiles_role ON public.learnova_profiles(role);
CREATE INDEX IF NOT EXISTS idx_ln_profiles_status ON public.learnova_profiles(account_status);

-- 2. LEARNOVA COURSES TABLE
CREATE TABLE IF NOT EXISTS public.learnova_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  subject TEXT NOT NULL,
  thumbnail_url TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  validity_days INTEGER NOT NULL DEFAULT 180,
  teacher_id UUID REFERENCES public.learnova_profiles(id) ON DELETE SET NULL,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_courses_teacher ON public.learnova_courses(teacher_id);
CREATE INDEX IF NOT EXISTS idx_ln_courses_published ON public.learnova_courses(is_published);

-- 3. LEARNOVA SUBJECTS TABLE
CREATE TABLE IF NOT EXISTS public.learnova_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.learnova_courses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_subjects_course ON public.learnova_subjects(course_id);

-- 4. LEARNOVA CHAPTERS TABLE
CREATE TABLE IF NOT EXISTS public.learnova_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.learnova_courses(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.learnova_subjects(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_chapters_course ON public.learnova_chapters(course_id);

-- 5. LEARNOVA LESSONS TABLE
CREATE TABLE IF NOT EXISTS public.learnova_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES public.learnova_chapters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_lessons_chapter ON public.learnova_lessons(chapter_id);

-- 6. LEARNOVA LESSON DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.learnova_lesson_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.learnova_lessons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size TEXT DEFAULT '4.2 MB',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_lesson_docs ON public.learnova_lesson_documents(lesson_id);

-- 7. LEARNOVA RECORDED LECTURES TABLE
CREATE TABLE IF NOT EXISTS public.learnova_lectures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.learnova_courses(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.learnova_subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.learnova_chapters(id) ON DELETE SET NULL,
  lesson_id UUID REFERENCES public.learnova_lessons(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_free_preview BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_lectures_course ON public.learnova_lectures(course_id);
CREATE INDEX IF NOT EXISTS idx_ln_lectures_chapter ON public.learnova_lectures(chapter_id);

-- 8. LEARNOVA LECTURE VIEWING PROGRESS
CREATE TABLE IF NOT EXISTS public.learnova_lecture_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lecture_id UUID NOT NULL REFERENCES public.learnova_lectures(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  watched_seconds INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  last_watched_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(lecture_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_ln_progress_student ON public.learnova_lecture_progress(student_id);

-- ==============================================================================
-- 2. VIRTUAL CLASSROOM & LIVE SESSIONS
-- ==============================================================================

-- 9. LEARNOVA LIVE CLASSES TABLE
CREATE TABLE IF NOT EXISTS public.learnova_live_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.learnova_courses(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  meeting_link TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL CHECK (status IN ('upcoming', 'live', 'completed', 'cancelled')) DEFAULT 'upcoming',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_live_classes_course ON public.learnova_live_classes(course_id);

-- 10. LEARNOVA CLASSROOMS TABLE (WEBRTC & LIVEKIT EGRESS)
CREATE TABLE IF NOT EXISTS public.learnova_classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.learnova_courses(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.learnova_subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.learnova_chapters(id) ON DELETE SET NULL,
  lesson_id UUID REFERENCES public.learnova_lessons(id) ON DELETE SET NULL,
  teacher_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL CHECK (status IN ('idle', 'live', 'ended')) DEFAULT 'idle',
  scheduled_at TIMESTAMPTZ NOT NULL,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  room_name TEXT NOT NULL UNIQUE,
  is_recording_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_classrooms_course ON public.learnova_classrooms(course_id);

-- 11. LEARNOVA CLASSROOM PARTICIPANTS
CREATE TABLE IF NOT EXISTS public.learnova_classroom_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.learnova_classrooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'student')),
  hand_raised BOOLEAN NOT NULL DEFAULT false,
  is_muted BOOLEAN NOT NULL DEFAULT false,
  is_camera_off BOOLEAN NOT NULL DEFAULT false,
  is_screen_sharing BOOLEAN NOT NULL DEFAULT false,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  left_at TIMESTAMPTZ,
  UNIQUE(classroom_id, user_id)
);

-- 12. LEARNOVA CLASSROOM CHAT
CREATE TABLE IF NOT EXISTS public.learnova_classroom_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.learnova_classrooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  message TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 13. LEARNOVA DIGITAL WHITEBOARD PAGES
CREATE TABLE IF NOT EXISTS public.learnova_whiteboard_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.learnova_classrooms(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL DEFAULT 1,
  data_json JSONB NOT NULL DEFAULT '{"elements": []}',
  preview_image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(classroom_id, page_number)
);

-- 14. LEARNOVA LECTURE RECORDINGS (APPROVAL WORKFLOW)
CREATE TABLE IF NOT EXISTS public.learnova_lecture_recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.learnova_classrooms(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  room_name TEXT NOT NULL,
  title TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  raw_video_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('processing', 'pending_approval', 'approved', 'rejected')) DEFAULT 'pending_approval',
  metadata_json JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  published_at TIMESTAMPTZ
);

-- ==============================================================================
-- 3. ACADEMIC & INSTITUTIONAL RESOURCES
-- ==============================================================================

-- 15. LEARNOVA PDF BOOKS & NOTES
CREATE TABLE IF NOT EXISTS public.learnova_books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.learnova_courses(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.learnova_chapters(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size TEXT DEFAULT '5 MB',
  is_downloadable BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_books_course ON public.learnova_books(course_id);

-- 16. LEARNOVA ATTENDANCE TABLE
CREATE TABLE IF NOT EXISTS public.learnova_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.learnova_courses(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'late')) DEFAULT 'present',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(course_id, student_id, date)
);

CREATE INDEX IF NOT EXISTS idx_ln_attendance_student ON public.learnova_attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_ln_attendance_course_date ON public.learnova_attendance(course_id, date);

-- ==============================================================================
-- 4. SUBSCRIPTIONS & MONETIZATION
-- ==============================================================================

-- 17. LEARNOVA SUBSCRIPTION PLANS
CREATE TABLE IF NOT EXISTS public.learnova_subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('monthly', 'yearly')),
  price NUMERIC(10,2) NOT NULL,
  duration_days INTEGER NOT NULL DEFAULT 30,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 18. LEARNOVA SUBSCRIPTIONS (PLANS & COURSE-WISE)
CREATE TABLE IF NOT EXISTS public.learnova_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES public.learnova_subscription_plans(id) ON DELETE SET NULL,
  course_id UUID REFERENCES public.learnova_courses(id) ON DELETE SET NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('plan', 'course')),
  start_date TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  expiry_date TIMESTAMPTZ NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'expired', 'cancelled')) DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ln_sub_student ON public.learnova_subscriptions(student_id);

-- 19. LEARNOVA ENROLLMENTS
CREATE TABLE IF NOT EXISTS public.learnova_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.learnova_courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'expired', 'revoked')) DEFAULT 'active',
  UNIQUE(student_id, course_id)
);

-- 20. LEARNOVA PAYMENTS & INVOICES
CREATE TABLE IF NOT EXISTS public.learnova_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.learnova_subscriptions(id) ON DELETE SET NULL,
  course_id UUID REFERENCES public.learnova_courses(id) ON DELETE SET NULL,
  plan_id UUID REFERENCES public.learnova_subscription_plans(id) ON DELETE SET NULL,
  amount NUMERIC(10,2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  provider VARCHAR(20) NOT NULL CHECK (provider IN ('razorpay', 'manual', 'test')) DEFAULT 'razorpay',
  order_id TEXT,
  payment_id TEXT,
  signature TEXT,
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'success', 'failed')) DEFAULT 'pending',
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 21. LEARNOVA NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.learnova_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.learnova_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(30) NOT NULL CHECK (type IN ('announcement', 'live_class', 'subscription', 'general')) DEFAULT 'general',
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.learnova_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_lesson_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_lecture_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_live_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_classroom_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_classroom_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_whiteboard_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_lecture_recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learnova_notifications ENABLE ROW LEVEL SECURITY;

-- Seamless Read/Write Policies for LEARNOVA
DROP POLICY IF EXISTS "ln_profiles_all" ON public.learnova_profiles;
CREATE POLICY "ln_profiles_all" ON public.learnova_profiles FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_courses_all" ON public.learnova_courses;
CREATE POLICY "ln_courses_all" ON public.learnova_courses FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_subjects_all" ON public.learnova_subjects;
CREATE POLICY "ln_subjects_all" ON public.learnova_subjects FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_chapters_all" ON public.learnova_chapters;
CREATE POLICY "ln_chapters_all" ON public.learnova_chapters FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_lessons_all" ON public.learnova_lessons;
CREATE POLICY "ln_lessons_all" ON public.learnova_lessons FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_docs_all" ON public.learnova_lesson_documents;
CREATE POLICY "ln_docs_all" ON public.learnova_lesson_documents FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_lectures_all" ON public.learnova_lectures;
CREATE POLICY "ln_lectures_all" ON public.learnova_lectures FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_progress_all" ON public.learnova_lecture_progress;
CREATE POLICY "ln_progress_all" ON public.learnova_lecture_progress FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_live_classes_all" ON public.learnova_live_classes;
CREATE POLICY "ln_live_classes_all" ON public.learnova_live_classes FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_classrooms_all" ON public.learnova_classrooms;
CREATE POLICY "ln_classrooms_all" ON public.learnova_classrooms FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_participants_all" ON public.learnova_classroom_participants;
CREATE POLICY "ln_participants_all" ON public.learnova_classroom_participants FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_chat_all" ON public.learnova_classroom_chat_messages;
CREATE POLICY "ln_chat_all" ON public.learnova_classroom_chat_messages FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_whiteboard_all" ON public.learnova_whiteboard_pages;
CREATE POLICY "ln_whiteboard_all" ON public.learnova_whiteboard_pages FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_recordings_all" ON public.learnova_lecture_recordings;
CREATE POLICY "ln_recordings_all" ON public.learnova_lecture_recordings FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_books_all" ON public.learnova_books;
CREATE POLICY "ln_books_all" ON public.learnova_books FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_attendance_all" ON public.learnova_attendance;
CREATE POLICY "ln_attendance_all" ON public.learnova_attendance FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_plans_all" ON public.learnova_subscription_plans;
CREATE POLICY "ln_plans_all" ON public.learnova_subscription_plans FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_subs_all" ON public.learnova_subscriptions;
CREATE POLICY "ln_subs_all" ON public.learnova_subscriptions FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_enrollments_all" ON public.learnova_enrollments;
CREATE POLICY "ln_enrollments_all" ON public.learnova_enrollments FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_payments_all" ON public.learnova_payments;
CREATE POLICY "ln_payments_all" ON public.learnova_payments FOR ALL USING (true);

DROP POLICY IF EXISTS "ln_notifications_all" ON public.learnova_notifications;
CREATE POLICY "ln_notifications_all" ON public.learnova_notifications FOR ALL USING (true);

-- ==============================================================================
-- 6. STORAGE BUCKETS
-- ==============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('learnova_lectures', 'learnova_lectures', true),
  ('learnova_recordings', 'learnova_recordings', true),
  ('learnova_books', 'learnova_books', true),
  ('learnova_avatars', 'learnova_avatars', true),
  ('learnova_whiteboard', 'learnova_whiteboard', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public learnova lecture streaming" ON storage.objects;
CREATE POLICY "Public learnova lecture streaming" ON storage.objects FOR SELECT USING (bucket_id = 'learnova_lectures');

DROP POLICY IF EXISTS "Public learnova book downloading" ON storage.objects;
CREATE POLICY "Public learnova book downloading" ON storage.objects FOR SELECT USING (bucket_id = 'learnova_books');

DROP POLICY IF EXISTS "Public learnova recordings preview" ON storage.objects;
CREATE POLICY "Public learnova recordings preview" ON storage.objects FOR SELECT USING (bucket_id = 'learnova_recordings');

DROP POLICY IF EXISTS "Public learnova avatars" ON storage.objects;
CREATE POLICY "Public learnova avatars" ON storage.objects FOR SELECT USING (bucket_id = 'learnova_avatars');

DROP POLICY IF EXISTS "Public learnova whiteboard" ON storage.objects;
CREATE POLICY "Public learnova whiteboard" ON storage.objects FOR SELECT USING (bucket_id = 'learnova_whiteboard');

-- ==============================================================================
-- 7. INITIAL INSTITUTE SEED DATA
-- ==============================================================================

-- Admin & Faculty & Scholar Profiles
INSERT INTO public.learnova_profiles (id, role, full_name, phone_number, email, avatar_url, registration_date, account_status)
VALUES 
(
  'a1111111-1111-1111-1111-111111111111',
  'admin',
  'Dr. Evelyn Reed (Institute Admin)',
  '+919876543210',
  'admin@learnova.edu',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
  '2026-01-01T00:00:00Z',
  'active'
),
(
  'b2222222-2222-2222-2222-222222222222',
  'teacher',
  'Prof. Marcus Vance (Senior Faculty)',
  '+919876543211',
  'teacher@learnova.edu',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
  '2026-01-05T00:00:00Z',
  'active'
),
(
  'c3333333-3333-3333-3333-333333333333',
  'student',
  'Aarav Sharma (Scholar)',
  '+919876543212',
  'student@learnova.edu',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=256&q=80',
  '2026-01-10T00:00:00Z',
  'active'
),
(
  'c4444444-4444-4444-4444-444444444444',
  'student',
  'Elena Rostova (Scholar)',
  '+919876543213',
  'elena@learnova.edu',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80',
  '2026-01-12T00:00:00Z',
  'active'
)
ON CONFLICT (phone_number) DO UPDATE
SET full_name = EXCLUDED.full_name, role = EXCLUDED.role;

-- Courses
INSERT INTO public.learnova_courses (id, title, code, description, subject, price, validity_days, teacher_id, is_published)
VALUES 
(
  'c0011111-1111-1111-1111-111111111111',
  'Advanced Quantum Mechanics & Relativity',
  'PHY-401',
  'Complete IIT-JEE & Olympiad level physics program covering modern atomic and relativity principles.',
  'Physics',
  4999.00,
  180,
  'b2222222-2222-2222-2222-222222222222',
  true
),
(
  'c0022222-2222-2222-2222-222222222222',
  'Calculus & Analytical Linear Algebra',
  'MTH-302',
  'Rigorous mathematical mastery program focusing on multivariable derivatives, vector calculus, and matrix transformations.',
  'Mathematics',
  3999.00,
  180,
  'b2222222-2222-2222-2222-222222222222',
  true
),
(
  'c0033333-3333-3333-3333-333333333333',
  'Organic Chemistry Synthesis & Mechanisms',
  'CHM-501',
  'Advanced reaction mechanisms, spectroscopy, and stereochemistry for competitive medical and engineering admissions.',
  'Chemistry',
  4499.00,
  180,
  'b2222222-2222-2222-2222-222222222222',
  true
)
ON CONFLICT (code) DO NOTHING;

-- Subscription Plans
INSERT INTO public.learnova_subscription_plans (id, name, type, price, duration_days, description, is_active)
VALUES
(
  'd0011111-1111-1111-1111-111111111111',
  'Monthly All-Access Scholar Pass',
  'monthly',
  1999.00,
  30,
  'Complete institute-wide access to all recorded lectures, live classes, study notes, and attendance tracking.',
  true
),
(
  'd0022222-2222-2222-2222-222222222222',
  'Yearly Institute Fellowship',
  'yearly',
  14999.00,
  365,
  'Annual subscription with prioritized faculty mentorship, personalized doubts clearance, and complete archive access.',
  true
)
ON CONFLICT (id) DO NOTHING;

-- Books
INSERT INTO public.learnova_books (id, course_id, title, subject, file_path, file_size, is_downloadable)
VALUES
(
  'b0011111-1111-1111-1111-111111111111',
  'c0011111-1111-1111-1111-111111111111',
  'Quantum Wave Mechanics Compendium',
  'Physics',
  'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
  '12.4 MB',
  true
),
(
  'b0022222-2222-2222-2222-222222222222',
  'c0022222-2222-2222-2222-222222222222',
  'Linear Transformations & Vector Spaces',
  'Mathematics',
  'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
  '8.7 MB',
  true
)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- 8. GRANT API PRIVILEGES TO ANON & AUTHENTICATED ROLES
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated;
