-- ==============================================================================
-- LEARNOVA: Virtual Classroom, WebRTC, Whiteboard & Egress Recording Migrations
-- Migration: 20260227_virtual_classroom_egress.sql
-- ==============================================================================

-- 1. SUBJECTS (Course -> Subject)
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_subjects_course ON public.subjects(course_id);

-- Alter chapters to link to subjects
DO $$ BEGIN
  ALTER TABLE public.chapters ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL;
EXCEPTION
  WHEN duplicate_column THEN null;
END $$;

-- 2. LESSONS (Chapter -> Lesson)
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_lessons_chapter ON public.lessons(chapter_id);

-- 3. LESSON DOCUMENTS (Lesson -> Multiple PDFs)
CREATE TABLE IF NOT EXISTS public.lesson_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size TEXT DEFAULT '4.2 MB',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_lesson_docs_lesson ON public.lesson_documents(lesson_id);

-- Alter lectures to link to lesson & subject
DO $$ BEGIN
  ALTER TABLE public.lectures ADD COLUMN IF NOT EXISTS lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL;
  ALTER TABLE public.lectures ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL;
EXCEPTION
  WHEN duplicate_column THEN null;
END $$;

-- 4. CLASSROOMS (In-App Virtual Classroom with LiveKit WebRTC)
CREATE TABLE IF NOT EXISTS public.classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_classrooms_course ON public.classrooms(course_id);
CREATE INDEX IF NOT EXISTS idx_classrooms_teacher ON public.classrooms(teacher_id);
CREATE INDEX IF NOT EXISTS idx_classrooms_status ON public.classrooms(status);

-- 5. CLASSROOM PARTICIPANTS
CREATE TABLE IF NOT EXISTS public.classroom_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'student')),
  hand_raised BOOLEAN NOT NULL DEFAULT false,
  is_muted BOOLEAN NOT NULL DEFAULT false,
  is_camera_off BOOLEAN NOT NULL DEFAULT false,
  is_screen_sharing BOOLEAN NOT NULL DEFAULT false,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  left_at TIMESTAMPTZ,
  UNIQUE(classroom_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_participants_room ON public.classroom_participants(classroom_id);

-- 6. CLASSROOM CHAT MESSAGES
CREATE TABLE IF NOT EXISTS public.classroom_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  sender_role VARCHAR(20) NOT NULL,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_messages_room ON public.classroom_messages(classroom_id);

-- 7. CLASSROOM SESSIONS
CREATE TABLE IF NOT EXISTS public.classroom_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  ended_at TIMESTAMPTZ,
  peak_participants INTEGER DEFAULT 0
);

-- 8. CLASSROOM RECORDINGS (LiveKit Egress Server-Side Output)
CREATE TABLE IF NOT EXISTS public.classroom_recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  egress_id TEXT,
  status VARCHAR(30) NOT NULL CHECK (
    status IN ('recording', 'processing', 'pending_approval', 'approved', 'rejected', 'failed')
  ) DEFAULT 'recording',
  raw_video_url TEXT,
  processed_video_url TEXT,
  thumbnail_url TEXT,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  file_size TEXT,
  error_message TEXT,
  proposed_title TEXT,
  proposed_description TEXT,
  attached_pdf_urls TEXT[],
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_lecture_id UUID REFERENCES public.lectures(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  finalized_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_recordings_room ON public.classroom_recordings(classroom_id);
CREATE INDEX IF NOT EXISTS idx_recordings_status ON public.classroom_recordings(status);

-- 9. WHITEBOARD PAGES
CREATE TABLE IF NOT EXISTS public.whiteboard_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL DEFAULT 1,
  background_pdf_url TEXT,
  strokes JSONB NOT NULL DEFAULT '[]'::jsonb,
  snapshot_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(classroom_id, page_number)
);

CREATE INDEX IF NOT EXISTS idx_whiteboard_room ON public.whiteboard_pages(classroom_id);

-- 10. RECORDING ASSETS
CREATE TABLE IF NOT EXISTS public.recording_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recording_id UUID NOT NULL REFERENCES public.classroom_recordings(id) ON DELETE CASCADE,
  asset_type VARCHAR(30) NOT NULL CHECK (asset_type IN ('video', 'thumbnail', 'whiteboard_page', 'pdf_attachment')),
  asset_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. RECORDING PUBLICATIONS
CREATE TABLE IF NOT EXISTS public.recording_publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recording_id UUID NOT NULL REFERENCES public.classroom_recordings(id) ON DELETE CASCADE,
  lecture_id UUID NOT NULL REFERENCES public.lectures(id) ON DELETE CASCADE,
  published_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- RLS SECURITY POLICIES FOR NEW TABLES
-- ==============================================================================

ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classroom_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classroom_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classroom_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classroom_recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whiteboard_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recording_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recording_publications ENABLE ROW LEVEL SECURITY;

-- Subjects & Lessons
CREATE POLICY "Subjects read policy" ON public.subjects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Subjects manage policy" ON public.subjects FOR ALL TO authenticated USING (public.is_admin() OR public.is_teacher());

CREATE POLICY "Lessons read policy" ON public.lessons FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lessons manage policy" ON public.lessons FOR ALL TO authenticated USING (public.is_admin() OR public.is_teacher());

CREATE POLICY "Lesson docs read policy" ON public.lesson_documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lesson docs manage policy" ON public.lesson_documents FOR ALL TO authenticated USING (public.is_admin() OR public.is_teacher());

-- Classrooms
CREATE POLICY "Classrooms read policy" ON public.classrooms FOR SELECT TO authenticated
  USING (public.has_active_access(auth.uid(), course_id));
CREATE POLICY "Classrooms teacher manage" ON public.classrooms FOR ALL TO authenticated
  USING (teacher_id = auth.uid() OR public.is_admin());

-- Participants & Chat
CREATE POLICY "Participants view policy" ON public.classroom_participants FOR SELECT TO authenticated USING (true);
CREATE POLICY "Participants insert/update" ON public.classroom_participants FOR ALL TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Messages read policy" ON public.classroom_messages FOR SELECT TO authenticated USING (true);
CREATE POLICY "Messages send policy" ON public.classroom_messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = auth.uid());

-- Recordings & Approval
CREATE POLICY "Recordings view policy" ON public.classroom_recordings FOR SELECT TO authenticated
  USING (status = 'approved' OR public.is_admin() OR EXISTS (
    SELECT 1 FROM public.classrooms c WHERE c.id = classroom_id AND c.teacher_id = auth.uid()
  ));
CREATE POLICY "Recordings manage policy" ON public.classroom_recordings FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_teacher());

-- Whiteboard
CREATE POLICY "Whiteboard read policy" ON public.whiteboard_pages FOR SELECT TO authenticated USING (true);
CREATE POLICY "Whiteboard write policy" ON public.whiteboard_pages FOR ALL TO authenticated
  USING (public.is_teacher() OR public.is_admin());
