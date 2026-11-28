-- ==============================================================================
-- LEARNOVA: Complete LMS & Subscription Database Foundation
-- Migration: 20260227_init_learnova_lms.sql
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (Supabase auth.users integration)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone_number);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(account_status);

-- 2. COURSES
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  subject TEXT NOT NULL,
  thumbnail_url TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  validity_days INTEGER NOT NULL DEFAULT 180,
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_courses_teacher ON public.courses(teacher_id);
CREATE INDEX IF NOT EXISTS idx_courses_published ON public.courses(is_published);

-- 3. CHAPTERS
CREATE TABLE IF NOT EXISTS public.chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_chapters_course ON public.chapters(course_id);

-- 4. RECORDED LECTURES
CREATE TABLE IF NOT EXISTS public.lectures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_free_preview BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_lectures_course ON public.lectures(course_id);
CREATE INDEX IF NOT EXISTS idx_lectures_chapter ON public.lectures(chapter_id);

-- 5. LECTURE VIEWING PROGRESS
CREATE TABLE IF NOT EXISTS public.lecture_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lecture_id UUID NOT NULL REFERENCES public.lectures(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  watched_seconds INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  last_watched_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(lecture_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_progress_student ON public.lecture_progress(student_id);

-- 6. LIVE CLASSES
CREATE TABLE IF NOT EXISTS public.live_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  meeting_link TEXT NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('upcoming', 'live', 'completed', 'cancelled')) DEFAULT 'upcoming',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_live_classes_course ON public.live_classes(course_id);
CREATE INDEX IF NOT EXISTS idx_live_classes_schedule ON public.live_classes(scheduled_at);

-- 7. PDF BOOKS & STUDY MATERIALS
CREATE TABLE IF NOT EXISTS public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size TEXT DEFAULT '5 MB',
  is_downloadable BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_books_course ON public.books(course_id);

-- 8. ATTENDANCE
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'late')) DEFAULT 'present',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(course_id, student_id, date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_student ON public.attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_course_date ON public.attendance(course_id, date);

-- 9. SUBSCRIPTION PLANS (Monthly / Yearly)
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('monthly', 'yearly')),
  price NUMERIC(10,2) NOT NULL,
  duration_days INTEGER NOT NULL DEFAULT 30,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. SUBSCRIPTIONS (Both Plan and Course subscriptions)
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES public.subscription_plans(id) ON DELETE SET NULL,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('plan', 'course')),
  start_date TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  expiry_date TIMESTAMPTZ NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'expired', 'cancelled')) DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_sub_student ON public.subscriptions(student_id);
CREATE INDEX IF NOT EXISTS idx_sub_expiry ON public.subscriptions(expiry_date);
CREATE INDEX IF NOT EXISTS idx_sub_status ON public.subscriptions(status);

-- 11. ENROLLMENTS
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'expired', 'revoked')) DEFAULT 'active',
  UNIQUE(student_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_student ON public.enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON public.enrollments(course_id);

-- 12. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  plan_id UUID REFERENCES public.subscription_plans(id) ON DELETE SET NULL,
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

CREATE INDEX IF NOT EXISTS idx_payments_student ON public.payments(student_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);

-- 13. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(30) NOT NULL CHECK (type IN ('announcement', 'live_class', 'subscription', 'general')) DEFAULT 'general',
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);

-- ==============================================================================
-- SECURITY & AUTHORIZATION FUNCTIONS (Server-side RLS Validation)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS VARCHAR AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND account_status = 'active';
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND account_status = 'active'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'teacher' AND account_status = 'active'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Entitlement validator: Checks if user has valid active subscription to a course or overall institute plan
CREATE OR REPLACE FUNCTION public.has_active_access(p_user_id UUID, p_course_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- 1. Admin has institute-wide access
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user_id AND role = 'admin' AND account_status = 'active') THEN
    RETURN TRUE;
  END IF;

  -- 2. Teacher assigned to course has access
  IF EXISTS (SELECT 1 FROM public.courses WHERE id = p_course_id AND teacher_id = p_user_id) THEN
    RETURN TRUE;
  END IF;

  -- 3. Check active, non-expired overall plan subscription (Monthly or Yearly)
  IF EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE student_id = p_user_id
      AND type = 'plan'
      AND status = 'active'
      AND expiry_date > now()
  ) THEN
    RETURN TRUE;
  END IF;

  -- 4. Check active, non-expired course-specific subscription
  IF EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE student_id = p_user_id
      AND type = 'course'
      AND course_id = p_course_id
      AND status = 'active'
      AND expiry_date > now()
  ) THEN
    RETURN TRUE;
  END IF;

  -- 5. Check active enrollment
  IF EXISTS (
    SELECT 1 FROM public.enrollments
    WHERE student_id = p_user_id
      AND course_id = p_course_id
      AND status = 'active'
  ) THEN
    RETURN TRUE;
  END IF;

  RETURN FALSE;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lecture_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Profiles view policy" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin() OR public.is_teacher());

CREATE POLICY "Admin manage profiles" ON public.profiles
  FOR ALL TO authenticated
  USING (public.is_admin());

-- COURSES
CREATE POLICY "Courses view policy" ON public.courses
  FOR SELECT TO authenticated
  USING (is_published = true OR public.is_admin() OR teacher_id = auth.uid());

CREATE POLICY "Admin manage courses" ON public.courses
  FOR ALL TO authenticated
  USING (public.is_admin());

CREATE POLICY "Teacher update assigned course" ON public.courses
  FOR UPDATE TO authenticated
  USING (teacher_id = auth.uid());

-- CHAPTERS & LECTURES
CREATE POLICY "Chapters view policy" ON public.chapters
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admin and Teachers manage chapters" ON public.chapters
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_teacher());

CREATE POLICY "Lectures view policy" ON public.lectures
  FOR SELECT TO authenticated
  USING (is_free_preview = true OR public.has_active_access(auth.uid(), course_id));

CREATE POLICY "Admin and Teachers manage lectures" ON public.lectures
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_teacher());

-- LECTURE PROGRESS
CREATE POLICY "Progress view own" ON public.lecture_progress
  FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin() OR public.is_teacher());

CREATE POLICY "Progress update own" ON public.lecture_progress
  FOR ALL TO authenticated
  USING (student_id = auth.uid());

-- LIVE CLASSES
CREATE POLICY "Live classes view policy" ON public.live_classes
  FOR SELECT TO authenticated
  USING (public.has_active_access(auth.uid(), course_id));

CREATE POLICY "Admin and Teachers manage live classes" ON public.live_classes
  FOR ALL TO authenticated
  USING (public.is_admin() OR teacher_id = auth.uid());

-- BOOKS & STUDY MATERIAL
CREATE POLICY "Books view policy" ON public.books
  FOR SELECT TO authenticated
  USING (public.has_active_access(auth.uid(), course_id));

CREATE POLICY "Admin and Teachers manage books" ON public.books
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_teacher());

-- ATTENDANCE
CREATE POLICY "Attendance view policy" ON public.attendance
  FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin() OR teacher_id = auth.uid());

CREATE POLICY "Teachers and Admin mark attendance" ON public.attendance
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_teacher());

-- SUBSCRIPTION PLANS
CREATE POLICY "Plans view policy" ON public.subscription_plans
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admin manage subscription plans" ON public.subscription_plans
  FOR ALL TO authenticated
  USING (public.is_admin());

-- SUBSCRIPTIONS
CREATE POLICY "Subscriptions view policy" ON public.subscriptions
  FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

CREATE POLICY "Admin manage subscriptions" ON public.subscriptions
  FOR ALL TO authenticated
  USING (public.is_admin());

-- ENROLLMENTS
CREATE POLICY "Enrollments view policy" ON public.enrollments
  FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin() OR public.is_teacher());

CREATE POLICY "Admin manage enrollments" ON public.enrollments
  FOR ALL TO authenticated
  USING (public.is_admin());

-- PAYMENTS
CREATE POLICY "Payments view own or admin" ON public.payments
  FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

CREATE POLICY "Admin manage payments" ON public.payments
  FOR ALL TO authenticated
  USING (public.is_admin());

-- NOTIFICATIONS
CREATE POLICY "Notifications view policy" ON public.notifications
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR user_id IS NULL OR public.is_admin());

CREATE POLICY "Admin manage notifications" ON public.notifications
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_teacher());
