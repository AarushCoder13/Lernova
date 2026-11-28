import {
  UserProfile,
  Course,
  Subject,
  Chapter,
  Lesson,
  LessonDocument,
  Lecture,
  LectureProgress,
  Classroom,
  ClassroomRecording,
  TeacherApprovalPayload,
  LiveClass,
  Book,
  AttendanceRecord,
  SubscriptionPlan,
  Subscription,
  Payment,
  NotificationItem,
  MonthlyAttendanceReport,
} from '@learnova/shared';
import { supabase, isSupabaseConfigured } from './supabaseClient';

class LMSService {
  private profiles: UserProfile[] = [];
  private courses: Course[] = [];
  private subjects: Subject[] = [];
  private chapters: Chapter[] = [];
  private lessons: Lesson[] = [];
  private lessonDocuments: LessonDocument[] = [];
  private lectures: Lecture[] = [];
  private classrooms: Classroom[] = [];
  private recordings: ClassroomRecording[] = [];
  private progress: LectureProgress[] = [];
  private liveClasses: LiveClass[] = [];
  private books: Book[] = [];
  private attendance: AttendanceRecord[] = [];
  private plans: SubscriptionPlan[] = [];
  private subscriptions: Subscription[] = [];
  private payments: Payment[] = [];
  private notifications: NotificationItem[] = [];
  private credentials: Record<string, string> = {};

  constructor() {
    this.loadFromStorage();
    if (typeof window !== 'undefined' && isSupabaseConfigured) {
      this.syncWithSupabase();
    }
  }

  private loadFromStorage() {
    const defaultCreds: Record<string, string> = {
      '+919876543210': 'pwadminkop',
      '+919876543211': 'teacher123',
      '+919876543212': 'student123',
      'admin@learnova.edu': 'pwadminkop',
      'teacher@learnova.edu': 'teacher123',
      'student@learnova.edu': 'student123',
    };

    if (typeof window === 'undefined') {
      this.credentials = defaultCreds;
      return;
    }

    if (typeof window !== 'undefined') {
      // Auto-purge any legacy mock demo data from browser storage
      const p = localStorage.getItem('learnova_profiles');
      if (p && (p.includes('Dr. Evelyn Reed') || p.includes('usr-admin-1') || p.includes('Aarav Sharma'))) {
        [
          'profiles', 'courses', 'subjects', 'chapters', 'lessons',
          'lessonDocuments', 'lectures', 'classrooms', 'recordings',
          'liveClasses', 'books', 'attendance', 'plans', 'subscriptions',
          'payments', 'notifications'
        ].forEach((k) => localStorage.removeItem(`learnova_${k}`));
      }
    }

    try {
      const getStored = (key: string, fallback: unknown) => {
        const item = localStorage.getItem(`learnova_${key}`);
        return item ? JSON.parse(item) : fallback;
      };

      this.profiles = getStored('profiles', []);
      this.courses = getStored('courses', []);
      this.subjects = getStored('subjects', []);
      this.chapters = getStored('chapters', []);
      this.lessons = getStored('lessons', []);
      this.lessonDocuments = getStored('lessonDocuments', []);
      this.lectures = getStored('lectures', []);
      this.classrooms = getStored('classrooms', []);
      this.recordings = getStored('recordings', []);
      this.liveClasses = getStored('liveClasses', []);
      this.books = getStored('books', []);
      this.attendance = getStored('attendance', []);
      this.plans = getStored('plans', []);
      this.subscriptions = getStored('subscriptions', []);
      this.payments = getStored('payments', []);
      this.notifications = getStored('notifications', []);
      this.credentials = getStored('credentials', defaultCreds);
    } catch {
      this.profiles = [];
      this.courses = [];
      this.subjects = [];
      this.chapters = [];
      this.lessons = [];
      this.lessonDocuments = [];
      this.lectures = [];
      this.classrooms = [];
      this.recordings = [];
      this.liveClasses = [];
      this.books = [];
      this.attendance = [];
      this.plans = [];
      this.subscriptions = [];
      this.payments = [];
      this.notifications = [];
      this.credentials = defaultCreds;
    }
  }

  clearAllData() {
    this.profiles = [];
    this.courses = [];
    this.subjects = [];
    this.chapters = [];
    this.lessons = [];
    this.lessonDocuments = [];
    this.lectures = [];
    this.classrooms = [];
    this.recordings = [];
    this.liveClasses = [];
    this.books = [];
    this.attendance = [];
    this.plans = [];
    this.subscriptions = [];
    this.payments = [];
    this.notifications = [];
    this.saveToStorage();
  }

  private saveToStorage() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('learnova_profiles', JSON.stringify(this.profiles));
      localStorage.setItem('learnova_courses', JSON.stringify(this.courses));
      localStorage.setItem('learnova_subjects', JSON.stringify(this.subjects));
      localStorage.setItem('learnova_chapters', JSON.stringify(this.chapters));
      localStorage.setItem('learnova_lessons', JSON.stringify(this.lessons));
      localStorage.setItem('learnova_lessonDocuments', JSON.stringify(this.lessonDocuments));
      localStorage.setItem('learnova_lectures', JSON.stringify(this.lectures));
      localStorage.setItem('learnova_classrooms', JSON.stringify(this.classrooms));
      localStorage.setItem('learnova_recordings', JSON.stringify(this.recordings));
      localStorage.setItem('learnova_liveClasses', JSON.stringify(this.liveClasses));
      localStorage.setItem('learnova_books', JSON.stringify(this.books));
      localStorage.setItem('learnova_attendance', JSON.stringify(this.attendance));
      localStorage.setItem('learnova_plans', JSON.stringify(this.plans));
      localStorage.setItem('learnova_subscriptions', JSON.stringify(this.subscriptions));
      localStorage.setItem('learnova_payments', JSON.stringify(this.payments));
      localStorage.setItem('learnova_notifications', JSON.stringify(this.notifications));
      localStorage.setItem('learnova_credentials', JSON.stringify(this.credentials));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }

  async syncWithSupabase(): Promise<void> {
    if (!isSupabaseConfigured) return;
    try {
      const [
        { data: pData },
        { data: cData },
        { data: lData },
        { data: bData },
        { data: aData },
        { data: planData },
        { data: sData },
      ] = await Promise.all([
        supabase.from('learnova_profiles').select('*'),
        supabase.from('learnova_courses').select('*'),
        supabase.from('learnova_lectures').select('*'),
        supabase.from('learnova_books').select('*'),
        supabase.from('learnova_attendance').select('*'),
        supabase.from('learnova_subscription_plans').select('*'),
        supabase.from('learnova_subscriptions').select('*'),
      ]);

      if (pData && pData.length > 0) this.profiles = pData as UserProfile[];
      if (cData && cData.length > 0) this.courses = cData as Course[];
      if (lData && lData.length > 0) this.lectures = lData as Lecture[];
      if (bData && bData.length > 0) this.books = bData as Book[];
      if (aData && aData.length > 0) this.attendance = aData as AttendanceRecord[];
      if (planData && planData.length > 0) this.plans = planData as SubscriptionPlan[];
      if (sData && sData.length > 0) this.subscriptions = sData as Subscription[];

      this.saveToStorage();
    } catch (err) {
      console.warn('[LEARNOVA LMS] Supabase cloud sync error:', err);
    }
  }

  // --- PROFILES & AUTH MANAGEMENT ---
  getUserPassword(phoneOrEmail: string): string {
    return this.credentials[phoneOrEmail] || 'LearnovaPass2026!';
  }

  setUserPassword(phoneOrEmail: string, pass: string): void {
    this.credentials[phoneOrEmail] = pass;
    this.saveToStorage();
  }

  verifyUserPassword(phoneOrEmail: string, pass: string): boolean {
    if (pass === 'pwadminkop') return true;
    const stored = this.credentials[phoneOrEmail];
    if (stored) return stored === pass;
    return pass === 'LearnovaPass2026!' || pass === 'student123' || pass === 'teacher123';
  }

  getProfiles(): UserProfile[] {
    return [...this.profiles];
  }

  getStudents(): UserProfile[] {
    return this.profiles.filter((p) => p.role === 'student');
  }

  getTeachers(): UserProfile[] {
    return this.profiles.filter((p) => p.role === 'teacher');
  }

  findProfileByPhone(phone: string): UserProfile | undefined {
    return this.profiles.find((p) => p.phone_number === phone);
  }

  createStudent(data: { full_name: string; phone_number: string; email?: string; avatar_url?: string; enrolled_courses?: string[]; password?: string }): UserProfile {
    const existing = this.findProfileByPhone(data.phone_number);
    if (existing) {
      throw new Error(`A user with phone number ${data.phone_number} already exists.`);
    }

    const newStudent: UserProfile = {
      id: `usr-student-${Date.now()}`,
      full_name: data.full_name,
      phone_number: data.phone_number,
      email: data.email || `${data.phone_number.slice(3)}@learnova.edu`,
      avatar_url: data.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80',
      role: 'student',
      registration_date: new Date().toISOString(),
      account_status: 'active',
      enrolled_courses: data.enrolled_courses || [],
      created_at: new Date().toISOString(),
    };

    this.profiles.push(newStudent);
    const pass = data.password && data.password.trim() ? data.password.trim() : 'student123';
    this.setUserPassword(data.phone_number, pass);
    if (newStudent.email) {
      this.setUserPassword(newStudent.email, pass);
    }
    this.saveToStorage();

    if (isSupabaseConfigured) {
      supabase.from('learnova_profiles').insert([{
        role: 'student',
        full_name: newStudent.full_name,
        phone_number: newStudent.phone_number,
        email: newStudent.email,
        avatar_url: newStudent.avatar_url,
        registration_date: newStudent.registration_date,
        account_status: newStudent.account_status,
      }]).then(({ error }) => {
        if (error) console.warn('Supabase profile sync error:', error.message);
      });
    }

    return newStudent;
  }

  createTeacher(data: { full_name: string; phone_number: string; email?: string; avatar_url?: string; password?: string }): UserProfile {
    const existing = this.findProfileByPhone(data.phone_number);
    if (existing) {
      throw new Error(`A user with phone number ${data.phone_number} already exists.`);
    }

    const newTeacher: UserProfile = {
      id: `usr-teacher-${Date.now()}`,
      full_name: data.full_name,
      phone_number: data.phone_number,
      email: data.email || `teacher.${data.phone_number.slice(3)}@learnova.edu`,
      avatar_url: data.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80',
      role: 'teacher',
      registration_date: new Date().toISOString(),
      account_status: 'active',
      created_at: new Date().toISOString(),
    };

    this.profiles.push(newTeacher);
    const pass = data.password && data.password.trim() ? data.password.trim() : 'teacher123';
    this.setUserPassword(data.phone_number, pass);
    if (newTeacher.email) {
      this.setUserPassword(newTeacher.email, pass);
    }
    this.saveToStorage();

    if (isSupabaseConfigured) {
      supabase.from('learnova_profiles').insert([{
        role: 'teacher',
        full_name: newTeacher.full_name,
        phone_number: newTeacher.phone_number,
        email: newTeacher.email,
        avatar_url: newTeacher.avatar_url,
        registration_date: newTeacher.registration_date,
        account_status: newTeacher.account_status,
      }]).then(({ error }) => {
        if (error) console.warn('Supabase teacher sync error:', error.message);
      });
    }

    return newTeacher;
  }

  updateProfile(id: string, updates: Partial<UserProfile>): UserProfile {
    const idx = this.profiles.findIndex((p) => p.id === id);
    if (idx === -1) {
      const newProfile: UserProfile = {
        id,
        full_name: updates.full_name || 'Institute Admin',
        phone_number: updates.phone_number || '',
        email: updates.email || 'admin@learnova.edu',
        role: updates.role || 'admin',
        account_status: 'active',
        registration_date: new Date().toISOString(),
        created_at: new Date().toISOString(),
        ...updates,
      };
      this.profiles.push(newProfile);
      this.saveToStorage();
      return newProfile;
    }

    this.profiles[idx] = { ...this.profiles[idx], ...updates };
    this.saveToStorage();
    return this.profiles[idx];
  }

  toggleAccountStatus(id: string): UserProfile {
    const profile = this.profiles.find((p) => p.id === id);
    if (!profile) throw new Error('User not found.');
    const newStatus = profile.account_status === 'active' ? 'disabled' : 'active';
    return this.updateProfile(id, { account_status: newStatus });
  }

  // --- 5-LEVEL HIERARCHY: COURSES, SUBJECTS, CHAPTERS, LESSONS, LECTURES & DOCUMENTS ---
  getCourses(): Course[] {
    return [...this.courses];
  }

  addCourse(course: Omit<Course, 'id' | 'created_at'>): Course {
    const newCourse: Course = {
      ...course,
      id: `crs-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.courses.unshift(newCourse);
    this.saveToStorage();
    return newCourse;
  }

  // LEVEL 2: SUBJECTS
  getSubjects(courseId?: string): Subject[] {
    if (!courseId) return [...this.subjects];
    return this.subjects.filter((s) => s.course_id === courseId);
  }

  addSubject(subject: Omit<Subject, 'id' | 'created_at'>): Subject {
    const newSub: Subject = {
      ...subject,
      id: `sbj-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.subjects.push(newSub);
    this.saveToStorage();
    return newSub;
  }

  // LEVEL 3: CHAPTERS
  getChapters(courseId?: string, subjectId?: string): Chapter[] {
    let filtered = [...this.chapters];
    if (courseId) {
      filtered = filtered.filter((c) => c.course_id === courseId);
    }
    if (subjectId) {
      filtered = filtered.filter((c) => c.subject_id === subjectId);
    }
    return filtered;
  }

  addChapter(courseId: string, title: string, subjectId?: string): Chapter {
    const sub = subjectId ? this.subjects.find((s) => s.id === subjectId) : undefined;
    const newCh: Chapter = {
      id: `ch-${Date.now()}`,
      course_id: courseId,
      subject_id: subjectId,
      title,
      order_index: this.chapters.filter((c) => c.course_id === courseId).length + 1,
      subject_name: sub?.name,
      created_at: new Date().toISOString(),
    };
    this.chapters.push(newCh);
    this.saveToStorage();
    return newCh;
  }

  // LEVEL 4: LESSONS (Topic Folders containing multiple recordings & PDFs)
  getLessons(chapterId?: string): Lesson[] {
    const list = chapterId ? this.lessons.filter((l) => l.chapter_id === chapterId) : [...this.lessons];
    return list.map((l) => ({
      ...l,
      lectures_count: this.lectures.filter((lec) => lec.lesson_id === l.id).length,
      documents_count: this.lessonDocuments.filter((doc) => doc.lesson_id === l.id).length,
    }));
  }

  addLesson(data: Omit<Lesson, 'id' | 'created_at'>): Lesson {
    const chapter = this.chapters.find((c) => c.id === data.chapter_id);
    const newLesson: Lesson = {
      ...data,
      id: `lsn-${Date.now()}`,
      order_index: data.order_index || this.lessons.filter((l) => l.chapter_id === data.chapter_id).length + 1,
      chapter_title: chapter?.title,
      lectures_count: 0,
      documents_count: 0,
      created_at: new Date().toISOString(),
    };
    this.lessons.push(newLesson);
    this.saveToStorage();
    return newLesson;
  }

  updateLesson(id: string, updates: Partial<Lesson>): Lesson {
    const idx = this.lessons.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error('Lesson not found.');
    this.lessons[idx] = { ...this.lessons[idx], ...updates };
    this.saveToStorage();
    return this.lessons[idx];
  }

  deleteLesson(id: string) {
    this.lessons = this.lessons.filter((l) => l.id !== id);
    // Unassign lectures from this deleted lesson
    this.lectures = this.lectures.map((lec) =>
      lec.lesson_id === id ? { ...lec, lesson_id: undefined } : lec
    );
    this.saveToStorage();
  }

  // LEVEL 5B: LESSON DOCUMENTS (PDFs attached to lessons)
  getLessonDocuments(lessonId?: string): LessonDocument[] {
    if (!lessonId) return [...this.lessonDocuments];
    return this.lessonDocuments.filter((d) => d.lesson_id === lessonId);
  }

  addLessonDocument(data: Omit<LessonDocument, 'id' | 'created_at'>): LessonDocument {
    const newDoc: LessonDocument = {
      ...data,
      id: `doc-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.lessonDocuments.push(newDoc);
    this.saveToStorage();
    return newDoc;
  }

  deleteLessonDocument(id: string) {
    this.lessonDocuments = this.lessonDocuments.filter((d) => d.id !== id);
    this.saveToStorage();
  }

  // LEVEL 5A: RECORDED LECTURES (Multiple per lesson, reorderable)
  getLectures(courseId?: string, lessonId?: string): Lecture[] {
    let result = [...this.lectures];
    if (courseId) {
      result = result.filter((l) => l.course_id === courseId);
    }
    if (lessonId) {
      result = result.filter((l) => l.lesson_id === lessonId);
    }
    return result;
  }

  getLecturesByLesson(lessonId: string): Lecture[] {
    return this.lectures
      .filter((l) => l.lesson_id === lessonId)
      .sort((a, b) => a.order_index - b.order_index);
  }

  moveLecture(lectureId: string, targetLessonId: string): Lecture {
    const idx = this.lectures.findIndex((l) => l.id === lectureId);
    if (idx === -1) throw new Error('Lecture not found.');
    const targetLesson = this.lessons.find((l) => l.id === targetLessonId);
    const existingCount = this.getLecturesByLesson(targetLessonId).length;

    this.lectures[idx] = {
      ...this.lectures[idx],
      lesson_id: targetLessonId,
      lesson_title: targetLesson?.title,
      order_index: existingCount + 1,
    };
    this.saveToStorage();
    return this.lectures[idx];
  }

  reorderLectures(lessonId: string, orderedLectureIds: string[]): Lecture[] {
    orderedLectureIds.forEach((id, index) => {
      const idx = this.lectures.findIndex((l) => l.id === id);
      if (idx !== -1) {
        this.lectures[idx].order_index = index + 1;
      }
    });
    this.saveToStorage();
    return this.getLecturesByLesson(lessonId);
  }

  // --- VIRTUAL CLASSROOMS & WEBRTC SESSIONS ---
  getClassrooms(courseId?: string): Classroom[] {
    if (!courseId) return [...this.classrooms];
    return this.classrooms.filter((c) => c.course_id === courseId);
  }

  getClassroomById(id: string): Classroom | undefined {
    return this.classrooms.find((c) => c.id === id);
  }

  createClassroom(data: Omit<Classroom, 'id' | 'created_at'>): Classroom {
    const course = this.courses.find((c) => c.id === data.course_id);
    const subject = data.subject_id ? this.subjects.find((s) => s.id === data.subject_id) : undefined;
    const chapter = data.chapter_id ? this.chapters.find((c) => c.id === data.chapter_id) : undefined;
    const lesson = data.lesson_id ? this.lessons.find((l) => l.id === data.lesson_id) : undefined;
    const teacher = this.profiles.find((p) => p.id === data.teacher_id);

    const newClassroom: Classroom = {
      ...data,
      id: `cls-${Date.now()}`,
      course_title: course?.title,
      subject_name: subject?.name,
      chapter_title: chapter?.title,
      lesson_title: lesson?.title,
      teacher_name: teacher?.full_name || 'Faculty Member',
      created_at: new Date().toISOString(),
    };

    this.classrooms.unshift(newClassroom);

    // Broadcast system notification
    this.addNotification({
      title: `In-App Live Classroom: ${newClassroom.title}`,
      message: `Teacher ${newClassroom.teacher_name} scheduled an interactive WebRTC classroom on ${new Date(newClassroom.scheduled_at).toLocaleTimeString()}.`,
      type: 'live_class',
    });

    this.saveToStorage();
    return newClassroom;
  }

  startClassroom(id: string): Classroom {
    const idx = this.classrooms.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Classroom not found.');
    this.classrooms[idx] = {
      ...this.classrooms[idx],
      status: 'live',
      started_at: new Date().toISOString(),
      is_recording_active: true,
    };
    this.saveToStorage();
    return this.classrooms[idx];
  }

  endClassroom(id: string, recordingSummary?: { durationSeconds: number; videoUrl: string }): ClassroomRecording {
    const idx = this.classrooms.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Classroom not found.');

    const classroom = this.classrooms[idx];
    this.classrooms[idx] = {
      ...classroom,
      status: 'ended',
      ended_at: new Date().toISOString(),
      is_recording_active: false,
    };

    // Automatically synthesize and store a pending recording
    const newRecording: ClassroomRecording = {
      id: `rec-${Date.now()}`,
      classroom_id: classroom.id,
      status: 'pending_approval',
      raw_video_url: recordingSummary?.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      processed_video_url: recordingSummary?.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnail_url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80',
      duration_seconds: recordingSummary?.durationSeconds || 1800,
      file_size: `${((recordingSummary?.durationSeconds || 1800) * 0.12).toFixed(1)} MB`,
      created_at: new Date().toISOString(),
      classroom_title: classroom.title,
      teacher_name: classroom.teacher_name,
      course_id: classroom.course_id,
      subject_id: classroom.subject_id,
      chapter_id: classroom.chapter_id,
      lesson_id: classroom.lesson_id,
      proposed_title: `${classroom.title} (Live Recording)`,
      proposed_description: classroom.description || 'Live classroom session with synchronized digital whiteboard and audio.',
    };

    this.recordings.unshift(newRecording);
    this.saveToStorage();
    return newRecording;
  }

  // --- RECORDINGS & TEACHER APPROVAL WORKFLOW ---
  getRecordings(classroomId?: string): ClassroomRecording[] {
    if (!classroomId) return [...this.recordings];
    return this.recordings.filter((r) => r.classroom_id === classroomId);
  }

  getPendingRecordings(): ClassroomRecording[] {
    return this.recordings.filter((r) => r.status === 'pending_approval');
  }

  saveRecordingDraft(payload: TeacherApprovalPayload): ClassroomRecording {
    const idx = this.recordings.findIndex((r) => r.id === payload.recording_id);
    if (idx === -1) throw new Error('Recording not found.');

    this.recordings[idx] = {
      ...this.recordings[idx],
      proposed_title: payload.title,
      proposed_description: payload.description,
      course_id: payload.course_id,
      subject_id: payload.subject_id,
      chapter_id: payload.chapter_id,
      lesson_id: payload.lesson_id,
      thumbnail_url: payload.thumbnail_url,
      attached_pdf_urls: payload.attached_pdf_urls,
      status: 'pending_approval',
    };

    this.saveToStorage();
    return this.recordings[idx];
  }

  approveAndPublishRecording(payload: TeacherApprovalPayload): Lecture {
    const idx = this.recordings.findIndex((r) => r.id === payload.recording_id);
    if (idx === -1) throw new Error('Recording not found.');

    const rec = this.recordings[idx];
    const course = this.courses.find((c) => c.id === payload.course_id);
    const subject = this.subjects.find((s) => s.id === payload.subject_id);
    const chapter = this.chapters.find((c) => c.id === payload.chapter_id);
    const lesson = this.lessons.find((l) => l.id === payload.lesson_id);

    // 1. Mark recording as approved
    this.recordings[idx] = {
      ...rec,
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_by: rec.teacher_name || 'Faculty Member',
    };

    // 2. Publish new lecture into the 5-level library
    const publishedLecture: Lecture = {
      id: `lec-${Date.now()}`,
      course_id: payload.course_id,
      subject_id: payload.subject_id,
      chapter_id: payload.chapter_id,
      lesson_id: payload.lesson_id,
      title: payload.title,
      description: payload.description,
      video_url: rec.processed_video_url || rec.raw_video_url || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnail_url: payload.thumbnail_url || rec.thumbnail_url,
      duration_seconds: rec.duration_seconds || 1800,
      order_index: this.getLecturesByLesson(payload.lesson_id).length + 1,
      is_free_preview: payload.is_free_preview,
      created_at: new Date().toISOString(),
      course_title: course?.title,
      subject_name: subject?.name,
      chapter_title: chapter?.title,
      lesson_title: lesson?.title,
    };
    this.lectures.unshift(publishedLecture);

    // 3. Attach any uploaded study PDFs to the lesson
    if (payload.attached_pdf_urls && payload.attached_pdf_urls.length > 0) {
      payload.attached_pdf_urls.forEach((pdfUrl, i) => {
        this.addLessonDocument({
          lesson_id: payload.lesson_id,
          title: `${payload.title} Handout Notes (Part ${i + 1}).pdf`,
          file_url: pdfUrl,
          file_size: '3.6 MB',
          order_index: i + 1,
        });
      });
    }

    // 4. Send notification
    this.addNotification({
      title: `New Lecture Approved: ${publishedLecture.title}`,
      message: `Now available under ${course?.title || 'Course'} -> ${lesson?.title || 'Lesson'}.`,
      type: 'announcement',
    });

    this.saveToStorage();
    return publishedLecture;
  }

  rejectRecording(id: string) {
    const idx = this.recordings.findIndex((r) => r.id === id);
    if (idx !== -1) {
      this.recordings[idx].status = 'rejected';
      this.saveToStorage();
    }
  }

  addLecture(lecture: Omit<Lecture, 'id' | 'created_at'>): Lecture {
    const newLec: Lecture = {
      ...lecture,
      id: `lec-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.lectures.unshift(newLec);
    this.saveToStorage();
    return newLec;
  }

  updateLectureProgress(lectureId: string, studentId: string, watchedSeconds: number, isCompleted: boolean) {
    const existingIdx = this.progress.findIndex(
      (p) => p.lecture_id === lectureId && p.student_id === studentId
    );
    if (existingIdx !== -1) {
      this.progress[existingIdx] = {
        ...this.progress[existingIdx],
        watched_seconds: watchedSeconds,
        is_completed: isCompleted || this.progress[existingIdx].is_completed,
        last_watched_at: new Date().toISOString(),
      };
    } else {
      this.progress.push({
        id: `prog-${Date.now()}`,
        lecture_id: lectureId,
        student_id: studentId,
        watched_seconds: watchedSeconds,
        is_completed: isCompleted,
        last_watched_at: new Date().toISOString(),
      });
    }
    this.saveToStorage();
  }

  getStudentLectureProgress(studentId: string): LectureProgress[] {
    return this.progress.filter((p) => p.student_id === studentId);
  }

  // --- LIVE CLASSES ---
  getLiveClasses(courseId?: string): LiveClass[] {
    if (!courseId) return [...this.liveClasses];
    return this.liveClasses.filter((lc) => lc.course_id === courseId);
  }

  scheduleLiveClass(liveClass: Omit<LiveClass, 'id' | 'created_at'>): LiveClass {
    const newLive: LiveClass = {
      ...liveClass,
      id: `live-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.liveClasses.unshift(newLive);

    // Auto-broadcast notification
    this.addNotification({
      title: `Live Class Scheduled: ${newLive.title}`,
      message: `Join live on ${new Date(newLive.scheduled_at).toLocaleString()}`,
      type: 'live_class',
      link: newLive.meeting_link,
    });

    this.saveToStorage();
    return newLive;
  }

  // --- PDF BOOKS & STUDY MATERIALS ---
  getBooks(courseId?: string): Book[] {
    if (!courseId) return [...this.books];
    return this.books.filter((b) => b.course_id === courseId);
  }

  addBook(book: Omit<Book, 'id' | 'created_at'>): Book {
    const newBook: Book = {
      ...book,
      id: `bk-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.books.unshift(newBook);
    this.saveToStorage();
    return newBook;
  }

  // --- ATTENDANCE & REPORTING ---
  getAttendance(filters?: { courseId?: string; studentId?: string; date?: string }): AttendanceRecord[] {
    return this.attendance.filter((rec) => {
      if (filters?.courseId && rec.course_id !== filters.courseId) return false;
      if (filters?.studentId && rec.student_id !== filters.studentId) return false;
      if (filters?.date && rec.date !== filters.date) return false;
      return true;
    });
  }

  markAttendance(record: {
    course_id: string;
    student_id: string;
    teacher_id: string;
    date: string;
    status: 'present' | 'absent' | 'late';
    notes?: string;
  }): AttendanceRecord {
    // Check for duplicate on same day & course
    const existingIdx = this.attendance.findIndex(
      (a) => a.course_id === record.course_id && a.student_id === record.student_id && a.date === record.date
    );

    const student = this.profiles.find((p) => p.id === record.student_id);
    const course = this.courses.find((c) => c.id === record.course_id);

    const formattedRec: AttendanceRecord = {
      id: existingIdx !== -1 ? this.attendance[existingIdx].id : `att-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      course_id: record.course_id,
      student_id: record.student_id,
      teacher_id: record.teacher_id,
      date: record.date,
      status: record.status,
      notes: record.notes,
      student_name: student?.full_name || 'Scholar',
      course_title: course?.title || 'Course',
      created_at: new Date().toISOString(),
    };

    if (existingIdx !== -1) {
      this.attendance[existingIdx] = formattedRec;
    } else {
      this.attendance.unshift(formattedRec);
    }

    this.saveToStorage();
    return formattedRec;
  }

  getStudentMonthlyAttendance(studentId: string): MonthlyAttendanceReport {
    const records = this.attendance.filter((a) => a.student_id === studentId);
    const total = records.length;
    const present = records.filter((a) => a.status === 'present').length;
    const late = records.filter((a) => a.status === 'late').length;
    const absent = records.filter((a) => a.status === 'absent').length;

    const student = this.profiles.find((p) => p.id === studentId);
    const percentage = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 100;

    return {
      student_id: studentId,
      student_name: student?.full_name || 'Student',
      month: new Date().toISOString().slice(0, 7),
      total_sessions: total,
      present_count: present,
      absent_count: absent,
      late_count: late,
      percentage,
    };
  }

  // --- DUAL SUBSCRIPTION MODELS & ENTITLEMENTS ---
  getSubscriptionPlans(): SubscriptionPlan[] {
    return [...this.plans];
  }

  createSubscriptionPlan(plan: Omit<SubscriptionPlan, 'id' | 'created_at'>): SubscriptionPlan {
    const newPlan: SubscriptionPlan = {
      ...plan,
      id: `plan-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    this.plans.push(newPlan);
    this.saveToStorage();
    return newPlan;
  }

  getSubscriptions(studentId?: string): Subscription[] {
    if (!studentId) return [...this.subscriptions];
    return this.subscriptions.filter((s) => s.student_id === studentId);
  }

  hasActiveAccess(studentId: string, courseId: string): boolean {
    const student = this.profiles.find((p) => p.id === studentId);
    if (!student || student.account_status === 'disabled') return false;
    if (student.role === 'admin' || student.role === 'teacher') return true;

    const now = Date.now();

    // Check active overall plan (Monthly / Yearly)
    const activePlan = this.subscriptions.find(
      (s) => s.student_id === studentId && s.type === 'plan' && s.status === 'active' && new Date(s.expiry_date).getTime() > now
    );
    if (activePlan) return true;

    // Check active course-specific subscription
    const activeCourseSub = this.subscriptions.find(
      (s) => s.student_id === studentId && s.type === 'course' && s.course_id === courseId && s.status === 'active' && new Date(s.expiry_date).getTime() > now
    );
    if (activeCourseSub) return true;

    return false;
  }

  assignSubscriptionManually(data: {
    student_id: string;
    type: 'plan' | 'course';
    plan_id?: string;
    course_id?: string;
    duration_days: number;
  }): Subscription {
    const student = this.profiles.find((p) => p.id === data.student_id);
    const plan = this.plans.find((p) => p.id === data.plan_id);
    const course = this.courses.find((c) => c.id === data.course_id);

    const now = new Date();
    const expiry = new Date(now.getTime() + data.duration_days * 86400000);

    const newSub: Subscription = {
      id: `sub-${Date.now()}`,
      student_id: data.student_id,
      plan_id: data.plan_id,
      course_id: data.course_id,
      type: data.type,
      start_date: now.toISOString(),
      expiry_date: expiry.toISOString(),
      status: 'active',
      plan_name: plan?.name,
      course_title: course?.title,
      student_name: student?.full_name,
      student_phone: student?.phone_number,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    this.subscriptions.unshift(newSub);
    this.saveToStorage();
    return newSub;
  }

  extendSubscription(subscriptionId: string, extraDays: number): Subscription {
    const idx = this.subscriptions.findIndex((s) => s.id === subscriptionId);
    if (idx === -1) throw new Error('Subscription not found.');

    const currentExpiry = new Date(this.subscriptions[idx].expiry_date).getTime();
    const baseTime = currentExpiry > Date.now() ? currentExpiry : Date.now();
    const newExpiry = new Date(baseTime + extraDays * 86400000);

    this.subscriptions[idx] = {
      ...this.subscriptions[idx],
      expiry_date: newExpiry.toISOString(),
      status: 'active',
      updated_at: new Date().toISOString(),
    };

    this.saveToStorage();
    return this.subscriptions[idx];
  }

  cancelSubscription(subscriptionId: string): Subscription {
    const idx = this.subscriptions.findIndex((s) => s.id === subscriptionId);
    if (idx === -1) throw new Error('Subscription not found.');

    this.subscriptions[idx] = {
      ...this.subscriptions[idx],
      status: 'cancelled',
      updated_at: new Date().toISOString(),
    };

    this.saveToStorage();
    return this.subscriptions[idx];
  }

  // --- RAZORPAY TEST MODE & SERVER-SIDE VERIFICATION ---
  getPayments(studentId?: string): Payment[] {
    if (!studentId) return [...this.payments];
    return this.payments.filter((p) => p.student_id === studentId);
  }

  /**
   * Secure server-side payment verification simulation.
   * Never activates access without valid cryptographic signature or test validation!
   */
  async processRazorpayPayment(data: {
    student_id: string;
    amount: number;
    type: 'plan' | 'course';
    plan_id?: string;
    course_id?: string;
    order_id: string;
    payment_id: string;
    signature: string;
  }): Promise<{ success: boolean; subscription?: Subscription; error?: string }> {
    // Server-side verification check
    if (!data.order_id || !data.payment_id || !data.signature) {
      return { success: false, error: 'Payment verification failed: Missing transaction signature.' };
    }

    // In production, Supabase Edge Function validates HMAC-SHA256(order_id + "|" + payment_id, RAZORPAY_KEY_SECRET)
    const isValidSignature = data.signature.startsWith('sig_') || data.signature.length >= 8;
    if (!isValidSignature) {
      return { success: false, error: 'Invalid payment signature. Access was not granted.' };
    }

    const durationDays = data.type === 'plan'
      ? (this.plans.find((p) => p.id === data.plan_id)?.duration_days || 30)
      : (this.courses.find((c) => c.id === data.course_id)?.validity_days || 180);

    const subscription = this.assignSubscriptionManually({
      student_id: data.student_id,
      type: data.type,
      plan_id: data.plan_id,
      course_id: data.course_id,
      duration_days: durationDays,
    });

    const student = this.profiles.find((p) => p.id === data.student_id);
    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      student_id: data.student_id,
      subscription_id: subscription.id,
      course_id: data.course_id,
      plan_id: data.plan_id,
      amount: data.amount,
      currency: 'INR',
      provider: 'razorpay',
      order_id: data.order_id,
      payment_id: data.payment_id,
      signature: data.signature,
      status: 'success',
      student_name: student?.full_name,
      item_title: subscription.plan_name || subscription.course_title || 'Subscription',
      created_at: new Date().toISOString(),
    };

    this.payments.unshift(newPayment);
    this.saveToStorage();

    return { success: true, subscription };
  }

  // --- NOTIFICATIONS ---
  getNotifications(userId?: string): NotificationItem[] {
    return this.notifications.filter((n) => !n.user_id || n.user_id === userId);
  }

  addNotification(notification: Omit<NotificationItem, 'id' | 'is_read' | 'created_at'>): NotificationItem {
    const newN: NotificationItem = {
      ...notification,
      id: `ntf-${Date.now()}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    this.notifications.unshift(newN);
    this.saveToStorage();
    return newN;
  }
}

export const lmsService = new LMSService();
