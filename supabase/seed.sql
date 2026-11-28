-- ==============================================================================
-- LEARNOVA: Complete Seed Data for LMS, Attendance & Subscriptions
-- ==============================================================================

-- 1. Profiles
INSERT INTO public.profiles (id, role, full_name, phone_number, email, avatar_url, registration_date, account_status)
VALUES 
(
  'a1111111-1111-1111-1111-111111111111',
  'admin',
  'Dr. Evelyn Reed',
  '+919876543210',
  'admin@learnova.edu',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
  '2026-01-01T00:00:00Z',
  'active'
),
(
  'b2222222-2222-2222-2222-222222222222',
  'teacher',
  'Prof. Marcus Vance',
  '+919876543211',
  'teacher@learnova.edu',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
  '2026-01-05T00:00:00Z',
  'active'
),
(
  'c3333333-3333-3333-3333-333333333333',
  'student',
  'Aarav Sharma',
  '+919876543212',
  'student@learnova.edu',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=256&q=80',
  '2026-01-10T00:00:00Z',
  'active'
),
(
  'c4444444-4444-4444-4444-444444444444',
  'student',
  'Elena Rostova',
  '+919876543213',
  'elena@learnova.edu',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80',
  '2026-01-12T00:00:00Z',
  'active'
)
ON CONFLICT (phone_number) DO UPDATE
SET full_name = EXCLUDED.full_name, role = EXCLUDED.role;

-- 2. Courses
INSERT INTO public.courses (id, title, code, description, subject, price, validity_days, teacher_id, is_published)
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
  'Multi-variable limits, derivatives, differential equations, matrices and vector spaces.',
  'Mathematics',
  3999.00,
  180,
  'b2222222-2222-2222-2222-222222222222',
  true
),
(
  'c0033333-3333-3333-3333-333333333333',
  'Full-Stack Machine Learning Systems',
  'CS-505',
  'Foundations of deep learning, PyTorch neural architectures, and edge deployment.',
  'Computer Science',
  5999.00,
  240,
  'b2222222-2222-2222-2222-222222222222',
  true
)
ON CONFLICT (code) DO NOTHING;

-- 3. Chapters
INSERT INTO public.chapters (id, course_id, title, order_index)
VALUES 
('ch001111-1111-1111-1111-111111111111', 'c0011111-1111-1111-1111-111111111111', 'Chapter 1: Wave-Particle Duality & Operators', 1),
('ch001112-1111-1111-1111-111111111111', 'c0011111-1111-1111-1111-111111111111', 'Chapter 2: Schrödinger Equation in 1D Wells', 2),
('ch002221-2222-2222-2222-222222222222', 'c0022222-2222-2222-2222-222222222222', 'Chapter 1: Vector Spaces & Eigenvalues', 1)
ON CONFLICT (id) DO NOTHING;

-- 4. Recorded Lectures
INSERT INTO public.lectures (id, course_id, chapter_id, title, description, video_url, thumbnail_url, duration_seconds, order_index, is_free_preview)
VALUES 
(
  'lec00111-1111-1111-1111-111111111111',
  'c0011111-1111-1111-1111-111111111111',
  'ch001111-1111-1111-1111-111111111111',
  'Introduction to Quantum Postulates & Wavefunctions',
  'Overview of normalization conditions, probability density, and physical observables.',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80',
  2400,
  1,
  true -- Free preview lecture!
),
(
  'lec00112-1111-1111-1111-111111111111',
  'c0011111-1111-1111-1111-111111111111',
  'ch001112-1111-1111-1111-111111111111',
  'Infinite Square Well & Boundary Conditions',
  'Detailed derivation of stationary state wave functions and energy quantization.',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=600&q=80',
  3120,
  2,
  false -- Requires active subscription!
),
(
  'lec00221-2222-2222-2222-222222222222',
  'c0022222-2222-2222-2222-222222222222',
  'ch002221-2222-2222-2222-222222222222',
  'Matrix Transformations, Span & Basis Concepts',
  'Geometric intuition of linear independence and basis change matrices.',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80',
  2800,
  1,
  true
)
ON CONFLICT (id) DO NOTHING;

-- 5. Live Classes
INSERT INTO public.live_classes (id, course_id, teacher_id, title, description, scheduled_at, duration_minutes, meeting_link, status)
VALUES 
(
  'live0011-1111-1111-1111-111111111111',
  'c0011111-1111-1111-1111-111111111111',
  'b2222222-2222-2222-2222-222222222222',
  'Live Masterclass: Harmonic Oscillator Ladder Operators',
  'Interactive problem-solving session with Prof. Marcus Vance.',
  now() + interval '1 day',
  90,
  'https://meet.google.com/lnv-qntm-cls',
  'upcoming'
),
(
  'live0022-2222-2222-2222-222222222222',
  'c0022222-2222-2222-2222-222222222222',
  'b2222222-2222-2222-2222-222222222222',
  'Live Doubt Clearing: Singular Value Decomposition (SVD)',
  'Q&A on problem set assignments and matrix proofs.',
  now() + interval '3 days',
  60,
  'https://meet.google.com/lnv-math-dbt',
  'upcoming'
)
ON CONFLICT (id) DO NOTHING;

-- 6. Books & PDF Notes
INSERT INTO public.books (id, course_id, chapter_id, title, subject, file_path, file_size, is_downloadable)
VALUES 
(
  'bk001111-1111-1111-1111-111111111111',
  'c0011111-1111-1111-1111-111111111111',
  'ch001111-1111-1111-1111-111111111111',
  'Quantum Mechanics Complete Formula Compendium & Derivations',
  'Physics',
  'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
  '4.2 MB',
  true
),
(
  'bk002222-2222-2222-2222-222222222222',
  'c0022222-2222-2222-2222-222222222222',
  'ch002221-2222-2222-2222-222222222222',
  'Linear Algebra Theorems & Solved Practice Problems',
  'Mathematics',
  'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
  '6.8 MB',
  true
)
ON CONFLICT (id) DO NOTHING;

-- 7. Subscription Plans
INSERT INTO public.subscription_plans (id, name, type, price, duration_days, description, is_active)
VALUES 
(
  'd0011111-1111-1111-1111-111111111111',
  'Learnova Pro Pass (Monthly)',
  'monthly',
  1999.00,
  30,
  'Access all recorded lectures, live classes, and downloadable PDF books across all subjects.',
  true
),
(
  'd0022222-2222-2222-2222-222222222222',
  'Learnova Premier Scholar (Yearly)',
  'yearly',
  14999.00,
  365,
  'Full academic session pass with priority doubt clearing, revision bootcamps, and test series.',
  true
)
ON CONFLICT (id) DO NOTHING;

-- 8. Subscriptions (Model A: Plan, Model B: Course)
INSERT INTO public.subscriptions (id, student_id, plan_id, course_id, type, start_date, expiry_date, status)
VALUES 
(
  'e0011111-1111-1111-1111-111111111111',
  'c3333333-3333-3333-3333-333333333333', -- Aarav Sharma
  'd0011111-1111-1111-1111-111111111111',
  null,
  'plan',
  now() - interval '10 days',
  now() + interval '20 days', -- Active
  'active'
),
(
  'e0022222-2222-2222-2222-222222222222',
  'c3333333-3333-3333-3333-333333333333', -- Aarav Sharma
  null,
  'c0011111-1111-1111-1111-111111111111',
  'course',
  now() - interval '30 days',
  now() + interval '150 days', -- Active course pass
  'active'
),
(
  'e0033333-3333-3333-3333-333333333333',
  'c4444444-4444-4444-4444-444444444444', -- Elena (Expired test subscription)
  'd0011111-1111-1111-1111-111111111111',
  null,
  'plan',
  now() - interval '60 days',
  now() - interval '30 days', -- Expired!
  'expired'
)
ON CONFLICT (id) DO NOTHING;

-- 9. Attendance
INSERT INTO public.attendance (course_id, student_id, teacher_id, date, status, notes)
VALUES 
('c0011111-1111-1111-1111-111111111111', 'c3333333-3333-3333-3333-333333333333', 'b2222222-2222-2222-2222-222222222222', CURRENT_DATE - 1, 'present', 'Participated actively in wave mechanics Q&A'),
('c0011111-1111-1111-1111-111111111111', 'c3333333-3333-3333-3333-333333333333', 'b2222222-2222-2222-2222-222222222222', CURRENT_DATE - 3, 'present', null),
('c0011111-1111-1111-1111-111111111111', 'c3333333-3333-3333-3333-333333333333', 'b2222222-2222-2222-2222-222222222222', CURRENT_DATE - 5, 'late', 'Joined 10 mins late due to transit'),
('c0011111-1111-1111-1111-111111111111', 'c4444444-4444-4444-4444-444444444444', 'b2222222-2222-2222-2222-222222222222', CURRENT_DATE - 1, 'present', null)
ON CONFLICT (course_id, student_id, date) DO NOTHING;

-- 10. Payments
INSERT INTO public.payments (id, student_id, subscription_id, amount, currency, provider, order_id, payment_id, status)
VALUES 
(
  'pay00111-1111-1111-1111-111111111111',
  'c3333333-3333-3333-3333-333333333333',
  'e0011111-1111-1111-1111-111111111111',
  1999.00,
  'INR',
  'razorpay',
  'order_LNV_test_001',
  'pay_LNV_test_001',
  'success'
)
ON CONFLICT (id) DO NOTHING;

-- 11. Notifications
INSERT INTO public.notifications (user_id, title, message, type)
VALUES 
(
  null,
  'Live Masterclass Tomorrow at 04:00 PM',
  'Quantum Mechanics harmonic oscillator live session with Prof. Marcus Vance.',
  'live_class'
),
(
  'c3333333-3333-3333-3333-333333333333',
  'Monthly Subscription Renewal Notice',
  'Your Pro Pass will renew in 20 days. Keep learning without limits!',
  'subscription'
);
