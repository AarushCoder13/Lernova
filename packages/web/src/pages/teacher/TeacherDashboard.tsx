import React, { useState } from 'react';
import {
  Video,
  Radio,
  BookOpen,
  CalendarCheck2,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  BookMarked,
  Layers,
  Sparkles,
  Play,
  Film,
  Users,
  Eye,
  ShieldAlert,
} from 'lucide-react';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { lmsService } from '../../lib/lmsService';
import { useAuth } from '../../context/AuthContext';
import { VirtualClassroom } from '../../components/classroom/VirtualClassroom';
import { TeacherApprovalModal } from '../../components/classroom/TeacherApprovalModal';
import { HierarchicalLibrary } from '../../components/classroom/HierarchicalLibrary';
import {
  formatDate,
  formatDateTime,
  formatDuration,
  Classroom,
  ClassroomRecording,
  Lecture,
} from '@learnova/shared';

interface TeacherDashboardProps {
  currentTab: string;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ currentTab }) => {
  const { user } = useAuth();
  const [courses] = useState(lmsService.getCourses());
  const [lectures, setLectures] = useState(lmsService.getLectures());
  const [classrooms, setClassrooms] = useState<Classroom[]>(lmsService.getClassrooms());
  const [pendingRecordings, setPendingRecordings] = useState<ClassroomRecording[]>(
    lmsService.getPendingRecordings()
  );
  const [books, setBooks] = useState(lmsService.getBooks());
  const [students] = useState(lmsService.getStudents());

  // Active in-app Live Classroom session
  const [activeClassroom, setActiveClassroom] = useState<Classroom | null>(null);

  // Active Teacher Approval Modal
  const [reviewRecording, setReviewRecording] = useState<ClassroomRecording | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);

  // Video preview player
  const [playingLecture, setPlayingLecture] = useState<Lecture | null>(null);

  // Attendance state
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'present' | 'absent' | 'late'>>({
    'usr-student-1': 'present',
    'usr-student-2': 'present',
  });
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Modal: Create Live Classroom
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [liveTitle, setLiveTitle] = useState('');
  const [liveDesc, setLiveDesc] = useState('');
  const [liveCourseId, setLiveCourseId] = useState(courses[0]?.id || '');
  const [liveDate, setLiveDate] = useState(new Date().toISOString().slice(0, 16));
  const [liveDuration, setLiveDuration] = useState(60);

  // Modal: Book / PDF
  const [showBookModal, setShowBookModal] = useState(false);
  const [bkTitle, setBkTitle] = useState('');
  const [bkSubject, setBkSubject] = useState('Physics');
  const [bkCourseId, setBkCourseId] = useState(courses[0]?.id || '');
  const [bkFilePath, setBkFilePath] = useState(
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
  );

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const reloadData = () => {
    setLectures(lmsService.getLectures());
    setClassrooms(lmsService.getClassrooms());
    setPendingRecordings(lmsService.getPendingRecordings());
    setBooks(lmsService.getBooks());
  };

  const handleMarkAttendance = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAttendance = () => {
    try {
      students.forEach((s) => {
        const status = attendanceMap[s.id] || 'present';
        lmsService.markAttendance({
          course_id: selectedCourseId,
          student_id: s.id,
          teacher_id: 'usr-teacher-1',
          date: attendanceDate,
          status,
          notes: notesMap[s.id],
        });
      });
      showFeedback('success', `Attendance for ${attendanceDate} saved without duplicates.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Save error';
      showFeedback('error', msg);
    }
  };

  const handleScheduleClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveTitle) {
      showFeedback('error', 'Please enter a classroom title.');
      return;
    }

    const roomName = `learnova-${Date.now().toString(36)}`;
    const createdClassroom = lmsService.createClassroom({
      course_id: liveCourseId,
      teacher_id: 'usr-teacher-1',
      title: liveTitle,
      description: liveDesc,
      scheduled_at: new Date(liveDate).toISOString(),
      duration_minutes: Number(liveDuration) || 60,
      room_name: roomName,
      status: 'idle',
      is_recording_active: false,
    });

    showFeedback(
      'success',
      `In-App Classroom "${liveTitle}" scheduled. Ready with WebRTC & Egress recording.`
    );
    setShowLiveModal(false);
    setLiveTitle('');
    setLiveDesc('');
    reloadData();
  };

  const handleLaunchClassroom = (room: Classroom) => {
    lmsService.startClassroom(room.id);
    setActiveClassroom({ ...room, status: 'live', is_recording_active: true });
  };

  const handleEndClassroom = (recordingSummary?: { durationSeconds: number; videoUrl: string }) => {
    if (!activeClassroom) return;
    const pendingRec = lmsService.endClassroom(activeClassroom.id, recordingSummary);
    setActiveClassroom(null);
    reloadData();
    showFeedback(
      'success',
      'Live Classroom ended. Server-side recording synthesized and queued for your approval.'
    );
    setReviewRecording(pendingRec);
    setShowApprovalModal(true);
  };

  const handleApprovalDone = (publishedLectureId: string) => {
    reloadData();
    showFeedback(
      'success',
      'Lecture approved and published to the 5-Level Learning Library for students!'
    );
  };

  const handleUploadBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bkTitle) {
      showFeedback('error', 'Please enter book / note title.');
      return;
    }

    lmsService.addBook({
      course_id: bkCourseId,
      title: bkTitle,
      subject: bkSubject,
      file_path: bkFilePath,
      file_size: '4.5 MB',
      is_downloadable: true,
    });

    showFeedback('success', `Study PDF "${bkTitle}" uploaded.`);
    reloadData();
    setShowBookModal(false);
    setBkTitle('');
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* FULLSCREEN VIRTUAL CLASSROOM MODAL */}
      {activeClassroom && (
        <VirtualClassroom
          classroom={activeClassroom}
          onEndClass={handleEndClassroom}
          onLeaveClass={() => setActiveClassroom(null)}
        />
      )}

      {/* TEACHER APPROVAL WORKFLOW MODAL */}
      <TeacherApprovalModal
        isOpen={showApprovalModal}
        recording={reviewRecording}
        onClose={() => {
          setShowApprovalModal(false);
          setReviewRecording(null);
        }}
        onApproved={handleApprovalDone}
        onSaveDraft={() => {
          reloadData();
          showFeedback('success', 'Recording draft saved. Find it in your pending review queue.');
        }}
      />

      {/* VIDEO PREVIEW MODAL */}
      {playingLecture && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel p-6 rounded-2xl border border-slate-700 max-w-3xl w-full space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">{playingLecture.title}</h3>
                <p className="text-xs text-slate-400">
                  {playingLecture.course_title} • {playingLecture.lesson_title || 'Core Lesson'}
                </p>
              </div>
              <button
                onClick={() => setPlayingLecture(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800"
              >
                ✕
              </button>
            </div>
            <div className="aspect-video bg-black rounded-xl overflow-hidden border border-slate-800">
              <video
                src={playingLecture.video_url}
                controls
                autoPlay
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      )}

      {/* Feedback Toast */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-center gap-2 shadow-lg animate-slideDown ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          {feedbackMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-white tracking-tight">Faculty Studio</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
              LiveKit WebRTC + Approval Pipeline
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {user?.full_name ? `${user.full_name} • Faculty Member` : 'Faculty Member • Department Portal'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              // Instant classroom
              const instant = lmsService.createClassroom({
                course_id: courses[0]?.id || 'crs-1',
                teacher_id: user?.id || 'usr-teacher-1',
                teacher_name: user?.full_name || 'Faculty Member',
                title: 'Instant Virtual Classroom & Whiteboard',
                description: 'Spontaneous live session with vector whiteboard and egress recording.',
                scheduled_at: new Date().toISOString(),
                duration_minutes: 60,
                room_name: `learnova-instant-${Date.now().toString(36)}`,
                status: 'idle',
                is_recording_active: false,
              });
              handleLaunchClassroom(instant);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-glow-blue flex items-center gap-2"
          >
            <Radio className="w-4 h-4 animate-pulse" />
            Launch Instant Live Classroom
          </button>
        </div>
      </div>

      {/* PENDING APPROVAL WORKFLOW BANNER (CRITICAL REQUIREMENT) */}
      {pendingRecordings.length > 0 && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-learnova-navy-850 to-slate-900 border border-amber-500/40 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Pending Lecture Recordings Waiting for Approval</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono">
                    {pendingRecordings.length} In Queue
                  </span>
                </h3>
                <p className="text-xs text-slate-300">
                  Student privacy gate: Classroom recordings remain confidential until you review, assign to
                  a lesson folder, and explicitly publish.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {pendingRecordings.map((rec) => (
              <div
                key={rec.id}
                className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 truncate">
                  <div className="w-12 h-12 rounded-lg bg-slate-900 overflow-hidden shrink-0 border border-slate-800 relative">
                    <img
                      src={rec.thumbnail_url}
                      alt="Thumbnail"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <Film className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-white truncate">
                      {rec.proposed_title || rec.classroom_title}
                    </h4>
                    <p className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{formatDuration(rec.duration_seconds)}</span>
                      <span>•</span>
                      <span className="text-emerald-400">{rec.file_size || '312 MB'}</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setReviewRecording(rec);
                    setShowApprovalModal(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1.5 shadow-sm shrink-0 transition"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Review & Publish
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* METRIC STATS */}
      {currentTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Assigned Courses"
            value={courses.length}
            subtitle="Under active instruction"
            icon={BookMarked}
            glowColor="blue"
          />
          <StatCard
            title="Recorded Lessons"
            value={lectures.length}
            subtitle="Published in 5-level library"
            icon={Video}
            glowColor="purple"
          />
          <StatCard
            title="Live Classrooms"
            value={classrooms.length}
            subtitle="In-App WebRTC Rooms"
            icon={Radio}
            glowColor="emerald"
          />
          <StatCard
            title="Pending Approvals"
            value={pendingRecordings.length}
            subtitle="Awaiting teacher review"
            icon={ShieldAlert}
            glowColor="cyan"
          />
        </div>
      )}

      {/* 1. IN-APP VIRTUAL CLASSROOMS (LIVEKIT WEBRTC) */}
      {(currentTab === 'overview' || currentTab === 'live_classes') && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Radio className="w-5 h-5 text-rose-400" />
                In-App Virtual Classrooms (Zero External Links)
              </h2>
              <p className="text-xs text-slate-400">
                Powered by LiveKit WebRTC with camera switcher, screen share, vector whiteboard, and simultaneous Egress recording.
              </p>
            </div>

            <button
              onClick={() => setShowLiveModal(true)}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Schedule Classroom
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classrooms.map((cls) => (
              <div
                key={cls.id}
                className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 relative overflow-hidden group hover:border-slate-700 transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {cls.course_title}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      Room: {cls.room_name}
                    </span>
                  </div>
                  <StatusBadge status={cls.status} />
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition">
                    {cls.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">{cls.description}</p>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300 pt-3 border-t border-slate-800">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    {formatDateTime(cls.scheduled_at)} ({cls.duration_minutes}m)
                  </span>

                  <button
                    onClick={() => handleLaunchClassroom(cls)}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-glow-blue transition"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Enter Classroom</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. 5-LEVEL HIERARCHICAL LEARNING LIBRARY */}
      {(currentTab === 'overview' || currentTab === 'lectures') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-blue-400" />
                Curriculum Hierarchy & Recorded Lectures
              </h2>
              <p className="text-xs text-slate-400">
                Course → Subject → Chapter → Lesson Topic Folders → Lectures & Attached Study PDFs
              </p>
            </div>
          </div>

          <HierarchicalLibrary
            isTeacher={true}
            onPlayLecture={(lec) => setPlayingLecture(lec)}
          />
        </div>
      )}

      {/* 3. ATTENDANCE REGISTER */}
      {(currentTab === 'overview' || currentTab === 'attendance') && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CalendarCheck2 className="w-5 h-5 text-emerald-400" />
                Live Attendance Register
              </h2>
              <p className="text-xs text-slate-400">
                Mark student attendance (Present, Absent, Late). Duplicate dates per course are automatically updated.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />

              <button
                onClick={handleSaveAttendance}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm"
              >
                Save Register
              </button>
            </div>
          </div>

          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs">
              <thead className="bg-learnova-navy-850 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-4">Scholar</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4">Status Selector</th>
                  <th className="p-4">Optional Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {students.map((student) => {
                  const currentStatus = attendanceMap[student.id] || 'present';
                  return (
                    <tr key={student.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={
                            student.avatar_url ||
                            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=128&q=80'
                          }
                          alt={student.full_name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <div className="font-bold text-white">{student.full_name}</div>
                          <div className="text-slate-500 text-[11px]">{student.email}</div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-slate-300">{student.phone_number}</td>
                      <td className="p-4">
                        <div className="inline-flex bg-slate-900 p-1 rounded-lg border border-slate-800 gap-1">
                          <button
                            type="button"
                            onClick={() => handleMarkAttendance(student.id, 'present')}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold transition flex items-center gap-1 ${
                              currentStatus === 'present'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkAttendance(student.id, 'late')}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold transition flex items-center gap-1 ${
                              currentStatus === 'late'
                                ? 'bg-amber-600 text-white shadow-sm'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <AlertCircle className="w-3 h-3" />
                            Late
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkAttendance(student.id, 'absent')}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold transition flex items-center gap-1 ${
                              currentStatus === 'absent'
                                ? 'bg-rose-600 text-white shadow-sm'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <XCircle className="w-3 h-3" />
                            Absent
                          </button>
                        </div>
                      </td>
                      <td className="p-4">
                        <input
                          type="text"
                          placeholder="e.g. Participated in derivations"
                          value={notesMap[student.id] || ''}
                          onChange={(e) =>
                            setNotesMap({ ...notesMap, [student.id]: e.target.value })
                          }
                          className="w-full bg-slate-900/60 border border-slate-800 rounded px-2 py-1 text-white text-[11px] focus:outline-none focus:border-blue-500"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. PDF BOOKS & STUDY MATERIALS */}
      {(currentTab === 'overview' || currentTab === 'books') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              Course PDF Books & Notes
            </h2>
            <button
              onClick={() => setShowBookModal(true)}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition shadow-sm flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Upload PDF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {books.map((b) => (
              <div
                key={b.id}
                className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-white">{b.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {b.course_title} • {b.subject} • {b.file_size}
                  </p>
                </div>
                <a
                  href={b.file_path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 text-xs font-semibold flex items-center gap-1"
                >
                  <span>View PDF</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: SCHEDULE LIVE CLASSROOM */}
      {showLiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl border border-slate-700 p-6 max-w-md w-full shadow-2xl animate-scaleIn">
            <h3 className="text-base font-bold text-white mb-2">Schedule In-App Virtual Classroom</h3>
            <p className="text-xs text-slate-400 mb-4">
              Direct WebRTC room creation with LiveKit token authentication and automated Egress recording.
            </p>
            <form onSubmit={handleScheduleClassroom} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Class Title *</label>
                <input
                  type="text"
                  required
                  value={liveTitle}
                  onChange={(e) => setLiveTitle(e.target.value)}
                  placeholder="e.g. Masterclass: Harmonic Oscillator"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Target Course *</label>
                <select
                  value={liveCourseId}
                  onChange={(e) => setLiveCourseId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={liveDate}
                    onChange={(e) => setLiveDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Duration (Mins)</label>
                  <input
                    type="number"
                    value={liveDuration}
                    onChange={(e) => setLiveDuration(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Topic Summary</label>
                <textarea
                  rows={2}
                  value={liveDesc}
                  onChange={(e) => setLiveDesc(e.target.value)}
                  placeholder="Derivations, problem solving, whiteboard focus..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowLiveModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold shadow-sm"
                >
                  Schedule Classroom
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: UPLOAD BOOK / PDF */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl border border-slate-700 p-6 max-w-md w-full shadow-2xl animate-scaleIn">
            <h3 className="text-base font-bold text-white mb-4">Upload PDF Book or Notes</h3>
            <form onSubmit={handleUploadBook} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Document Title</label>
                <input
                  type="text"
                  required
                  value={bkTitle}
                  onChange={(e) => setBkTitle(e.target.value)}
                  placeholder="e.g. Chapter 1 Formula Sheet & Problems"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Subject</label>
                <input
                  type="text"
                  required
                  value={bkSubject}
                  onChange={(e) => setBkSubject(e.target.value)}
                  placeholder="Physics / Mathematics / CS"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Target Course</label>
                <select
                  value={bkCourseId}
                  onChange={(e) => setBkCourseId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">PDF File Storage Link</label>
                <input
                  type="url"
                  required
                  value={bkFilePath}
                  onChange={(e) => setBkFilePath(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold"
                >
                  Upload Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
