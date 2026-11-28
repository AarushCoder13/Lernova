export type UserRole = 'admin' | 'teacher' | 'student';
export type AccountStatus = 'active' | 'disabled';

export interface UserProfile {
  id: string;
  email?: string;
  full_name: string;
  phone_number: string; // E.164 formatted: +91XXXXXXXXXX
  avatar_url?: string;
  role: UserRole;
  registration_date: string;
  account_status: AccountStatus;
  status?: string;
  created_at: string;
  enrolled_courses?: string[];
  metadata?: Record<string, unknown>;
}

export interface InstituteInfo {
  id: string;
  name: string;
  code: string;
  tagline: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  logo_url?: string;
  website?: string;
}

// ==============================================================================
// 5-LEVEL HIERARCHY: Course -> Subject -> Chapter -> Lesson -> (Lectures + PDFs)
// ==============================================================================

export interface Course {
  id: string;
  title: string;
  code: string;
  description: string;
  subject: string;
  thumbnail_url?: string;
  price: number;
  validity_days: number;
  total_hours?: number;
  fee_amount?: number;
  is_published: boolean;
  teacher_id?: string;
  teacher_name?: string;
  created_at: string;
  subjects_count?: number;
  chapters_count?: number;
  lectures_count?: number;
  books_count?: number;
}

export interface Subject {
  id: string;
  course_id: string;
  name: string;
  code: string;
  description?: string;
  order_index: number;
  created_at: string;
}

export interface Chapter {
  id: string;
  course_id: string;
  subject_id?: string;
  title: string;
  order_index: number;
  created_at: string;
  subject_name?: string;
}

export interface Lesson {
  id: string;
  chapter_id: string;
  title: string;
  description?: string;
  order_index: number;
  created_at: string;
  chapter_title?: string;
  lectures_count?: number;
  documents_count?: number;
}

export interface LessonDocument {
  id: string;
  lesson_id: string;
  title: string;
  file_url: string;
  file_size?: string;
  order_index: number;
  created_at: string;
}

export interface Lecture {
  id: string;
  course_id: string;
  subject_id?: string;
  chapter_id?: string;
  lesson_id?: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url?: string;
  duration_seconds: number;
  order_index: number;
  is_free_preview: boolean;
  created_at: string;
  subject_name?: string;
  chapter_title?: string;
  lesson_title?: string;
  course_title?: string;
}

export interface LectureProgress {
  id: string;
  lecture_id: string;
  student_id: string;
  watched_seconds: number;
  is_completed: boolean;
  last_watched_at: string;
}

// ==============================================================================
// VIRTUAL CLASSROOM & WEBRTC LIVEKIT MODELS
// ==============================================================================

export type ClassroomStatus = 'idle' | 'live' | 'ended';

export interface Classroom {
  id: string;
  course_id: string;
  subject_id?: string;
  chapter_id?: string;
  lesson_id?: string;
  teacher_id: string;
  title: string;
  description?: string;
  status: ClassroomStatus;
  scheduled_at: string;
  started_at?: string;
  ended_at?: string;
  duration_minutes: number;
  room_name: string; // LiveKit room identity
  is_recording_active: boolean;
  created_at: string;
  teacher_name?: string;
  course_title?: string;
  subject_name?: string;
  chapter_title?: string;
  lesson_title?: string;
}

export interface ClassroomParticipant {
  id: string;
  classroom_id: string;
  user_id: string;
  user_name: string;
  role: UserRole;
  hand_raised: boolean;
  is_muted: boolean;
  is_camera_off: boolean;
  is_screen_sharing: boolean;
  joined_at: string;
  connection_quality?: 'excellent' | 'good' | 'poor';
}

export interface ClassroomMessage {
  id: string;
  classroom_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: UserRole;
  text: string;
  created_at: string;
}

export type ClassroomLayoutType = 'split' | 'presentation';
export type PipCornerPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
export type PipSize = 'sm' | 'md' | 'lg';

export interface ClassroomLayoutState {
  layout: ClassroomLayoutType; // 'split' | 'presentation'
  splitRatio: number; // percentage width of camera panel in desktop split (e.g. 35 -> 35% camera, 65% whiteboard)
  presentationContent: 'whiteboard' | 'screen';
  pipPosition: PipCornerPosition;
  pipCustomCoords?: { x: number; y: number };
  pipSize: PipSize;
  lastUpdated: number;
}

// ==============================================================================
// DIGITAL WHITEBOARD MODELS
// ==============================================================================

export type WhiteboardTool = 'pen' | 'eraser' | 'rect' | 'circle' | 'line' | 'text';

export interface WhiteboardPoint {
  x: number;
  y: number;
}

export interface WhiteboardStroke {
  id: string;
  page_id: string;
  tool: WhiteboardTool;
  color: string;
  thickness: number;
  points: WhiteboardPoint[];
  text?: string;
  font_size?: number;
  timestamp: number;
}

export interface WhiteboardPage {
  id: string;
  classroom_id: string;
  page_number: number;
  background_pdf_url?: string;
  strokes: WhiteboardStroke[];
  created_at: string;
}

// ==============================================================================
// SIMULTANEOUS RECORDING & TEACHER APPROVAL
// ==============================================================================

export type RecordingStatus =
  | 'recording'
  | 'processing'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'failed';

export interface ClassroomRecording {
  id: string;
  classroom_id: string;
  egress_id?: string;
  status: RecordingStatus;
  raw_video_url?: string;
  processed_video_url?: string;
  thumbnail_url?: string;
  whiteboard_export_urls?: string[];
  duration_seconds: number;
  file_size?: string;
  error_message?: string;
  created_at: string;
  finalized_at?: string;
  // Approval metadata
  course_id?: string;
  subject_id?: string;
  chapter_id?: string;
  lesson_id?: string;
  proposed_title?: string;
  proposed_description?: string;
  attached_pdf_urls?: string[];
  approved_at?: string;
  approved_by?: string;
  classroom_title?: string;
  teacher_name?: string;
}

export interface TeacherApprovalPayload {
  recording_id: string;
  title: string;
  description: string;
  course_id: string;
  subject_id: string;
  chapter_id: string;
  lesson_id: string;
  new_lesson_title?: string;
  thumbnail_url?: string;
  attached_pdf_urls?: string[];
  is_free_preview: boolean;
  status: 'approved' | 'draft';
}

// ==============================================================================
// LEGACY & SUPPORTING TYPES
// ==============================================================================

export interface LiveClass {
  id: string;
  course_id: string;
  teacher_id: string;
  title: string;
  description: string;
  scheduled_at: string;
  duration_minutes: number;
  meeting_link: string;
  status: 'upcoming' | 'live' | 'completed' | 'cancelled';
  created_at: string;
  teacher_name?: string;
  course_title?: string;
}

export interface Book {
  id: string;
  course_id: string;
  chapter_id?: string;
  title: string;
  subject: string;
  file_path: string;
  file_size?: string;
  is_downloadable: boolean;
  created_at: string;
  course_title?: string;
  chapter_title?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceRecord {
  id: string;
  course_id: string;
  student_id: string;
  teacher_id: string;
  date: string;
  status: AttendanceStatus;
  notes?: string;
  student_name?: string;
  course_title?: string;
  created_at: string;
}

export interface MonthlyAttendanceReport {
  student_id: string;
  student_name: string;
  month: string;
  total_sessions: number;
  present_count: number;
  absent_count: number;
  late_count: number;
  percentage: number;
}

export type SubscriptionPlanType = 'monthly' | 'yearly';

export interface SubscriptionPlan {
  id: string;
  name: string;
  type: SubscriptionPlanType;
  price: number;
  duration_days: number;
  description: string;
  is_active: boolean;
  created_at: string;
}

export type SubscriptionType = 'plan' | 'course';
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled';

export interface Subscription {
  id: string;
  student_id: string;
  plan_id?: string;
  course_id?: string;
  type: SubscriptionType;
  start_date: string;
  expiry_date: string;
  status: SubscriptionStatus;
  created_at: string;
  updated_at: string;
  plan_name?: string;
  course_title?: string;
  student_name?: string;
  student_phone?: string;
}

export type PaymentProvider = 'razorpay' | 'manual' | 'test';
export type PaymentStatus = 'pending' | 'success' | 'failed';

export interface Payment {
  id: string;
  student_id: string;
  subscription_id?: string;
  course_id?: string;
  plan_id?: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  order_id?: string;
  payment_id?: string;
  signature?: string;
  status: PaymentStatus;
  metadata?: Record<string, unknown>;
  created_at: string;
  student_name?: string;
  item_title?: string;
}

export interface NotificationItem {
  id: string;
  user_id?: string;
  title: string;
  message: string;
  type: 'announcement' | 'live_class' | 'subscription' | 'recording_ready' | 'general';
  link?: string;
  is_read: boolean;
  created_at: string;
}

export interface DashboardMetrics {
  totalStudents: number;
  totalTeachers: number;
  activeCourses: number;
  activeBatches: number;
  monthlyRevenue: number;
  averageAttendance: number;
  activeSubscribers: number;
  totalLectures: number;
  upcomingLiveClasses: number;
  pendingApprovals: number;
}
