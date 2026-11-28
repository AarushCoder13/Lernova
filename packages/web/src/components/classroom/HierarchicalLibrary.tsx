import React, { useState } from 'react';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Video,
  FileText,
  Play,
  Lock,
  Plus,
  Trash2,
  ArrowUpDown,
  MoveRight,
  Layers,
  BookOpen,
  ExternalLink,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  Course,
  Subject,
  Chapter,
  Lesson,
  Lecture,
  LessonDocument,
  formatDuration,
} from '@learnova/shared';
import { lmsService } from '../../lib/lmsService';

interface HierarchicalLibraryProps {
  isTeacher?: boolean;
  studentId?: string;
  onPlayLecture: (lecture: Lecture) => void;
  onUnlockCourse?: (courseId: string) => void;
}

export const HierarchicalLibrary: React.FC<HierarchicalLibraryProps> = ({
  isTeacher = false,
  studentId,
  onPlayLecture,
  onUnlockCourse,
}) => {
  const courses = lmsService.getCourses();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '');

  // Expansions state
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    'ch-1': true,
    'ch-2': true,
    'ch-3': true,
  });
  const [expandedLessons, setExpandedLessons] = useState<Record<string, boolean>>({
    'lsn-1': true,
    'lsn-2': true,
    'lsn-3': true,
    'lsn-4': true,
  });

  // Teacher management modal / inline forms
  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [addLessonChapterId, setAddLessonChapterId] = useState('');
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonDesc, setNewLessonDesc] = useState('');

  // Move lecture modal
  const [movingLecture, setMovingLecture] = useState<Lecture | null>(null);
  const [targetLessonId, setTargetLessonId] = useState('');

  // Reload trigger
  const [refreshKey, setRefreshKey] = useState(0);
  const triggerRefresh = () => setRefreshKey((k) => k + 1);

  const subjects = lmsService.getSubjects(selectedCourseId);
  const chapters = lmsService.getChapters(selectedCourseId);
  const allLessons = lmsService.getLessons();
  const allLectures = lmsService.getLectures(selectedCourseId);

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const toggleLesson = (lessonId: string) => {
    setExpandedLessons((prev) => ({ ...prev, [lessonId]: !prev[lessonId] }));
  };

  const handleCreateLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle.trim() || !addLessonChapterId) return;

    lmsService.addLesson({
      chapter_id: addLessonChapterId,
      title: newLessonTitle.trim(),
      description: newLessonDesc.trim(),
      order_index: 99,
    });

    setNewLessonTitle('');
    setNewLessonDesc('');
    setShowAddLessonModal(false);
    triggerRefresh();
  };

  const handleDeleteLesson = (lessonId: string) => {
    if (window.confirm('Are you sure you want to delete this lesson folder? Recordings will be unassigned.')) {
      lmsService.deleteLesson(lessonId);
      triggerRefresh();
    }
  };

  const handleMoveLecture = () => {
    if (!movingLecture || !targetLessonId) return;
    lmsService.moveLecture(movingLecture.id, targetLessonId);
    setMovingLecture(null);
    setTargetLessonId('');
    triggerRefresh();
  };

  const handleReorder = (lessonId: string, lectureId: string, direction: 'up' | 'down') => {
    const list = lmsService.getLecturesByLesson(lessonId);
    const idx = list.findIndex((l) => l.id === lectureId);
    if (idx === -1) return;
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === list.length - 1) return;

    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    const temp = list[idx];
    list[idx] = list[swapIdx];
    list[swapIdx] = temp;

    lmsService.reorderLectures(
      lessonId,
      list.map((l) => l.id)
    );
    triggerRefresh();
  };

  const hasCourseAccess = (courseId: string) => {
    if (isTeacher) return true;
    if (!studentId) return true;
    return lmsService.hasActiveAccess(studentId, courseId);
  };

  return (
    <div className="space-y-6">
      {/* Course Level Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {courses.map((course) => {
          const isSelected = course.id === selectedCourseId;
          const isAccessible = hasCourseAccess(course.id);
          return (
            <button
              key={course.id}
              onClick={() => setSelectedCourseId(course.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-glow-blue border border-blue-400/40'
                  : 'bg-learnova-navy-850 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{course.title}</span>
              {!isAccessible && !isTeacher && <Lock className="w-3 h-3 text-amber-400" />}
            </button>
          );
        })}
      </div>

      {/* Hierarchy Header Info */}
      <div className="p-4 bg-gradient-to-r from-blue-900/20 via-learnova-navy-850 to-slate-900 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-blue-400">
              5-Level Structured Curriculum Library
            </div>
            <div className="text-xs text-slate-400">
              Course → Subject → Chapter → Lesson Topic Folders → (Multiple Recordings + Study PDFs)
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          Total Lectures: <span className="text-white font-bold">{allLectures.length}</span>
        </div>
      </div>

      {/* Hierarchy Tree Rendering */}
      <div className="space-y-4">
        {chapters.map((chapter) => {
          const isChapExpanded = expandedChapters[chapter.id] ?? true;
          const chapterLessons = lmsService.getLessons(chapter.id);

          return (
            <div
              key={chapter.id}
              className="bg-learnova-navy-900 border border-slate-800 rounded-2xl overflow-hidden transition"
            >
              {/* Chapter Header */}
              <div
                onClick={() => toggleChapter(chapter.id)}
                className="px-5 py-3.5 bg-learnova-navy-850 hover:bg-slate-800/60 cursor-pointer flex items-center justify-between border-b border-slate-800/80 transition"
              >
                <div className="flex items-center gap-3">
                  <button className="text-slate-400 p-0.5">
                    {isChapExpanded ? (
                      <ChevronDown className="w-4 h-4 text-blue-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {chapter.subject_name || 'Physics'}
                      </span>
                      <h3 className="text-sm font-bold text-white">{chapter.title}</h3>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 font-mono">
                    {chapterLessons.length} Topic Folders
                  </span>
                  {isTeacher && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAddLessonChapterId(chapter.id);
                        setShowAddLessonModal(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30 text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      Add Lesson Folder
                    </button>
                  )}
                </div>
              </div>

              {/* Chapter Content: Lessons */}
              {isChapExpanded && (
                <div className="p-4 space-y-3">
                  {chapterLessons.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500">
                      No lesson folders created in this chapter yet.
                    </div>
                  ) : (
                    chapterLessons.map((lesson) => {
                      const isLessExpanded = expandedLessons[lesson.id] ?? true;
                      const lessonLectures = lmsService.getLecturesByLesson(lesson.id);
                      const lessonDocs = lmsService.getLessonDocuments(lesson.id);

                      return (
                        <div
                          key={lesson.id}
                          className="bg-slate-950/70 border border-slate-800/90 rounded-xl overflow-hidden"
                        >
                          {/* Lesson Folder Header */}
                          <div
                            onClick={() => toggleLesson(lesson.id)}
                            className="px-4 py-3 bg-learnova-navy-800/40 hover:bg-slate-800/40 cursor-pointer flex items-center justify-between border-b border-slate-800/60 transition"
                          >
                            <div className="flex items-center gap-2.5">
                              {isLessExpanded ? (
                                <FolderOpen className="w-4 h-4 text-amber-400" />
                              ) : (
                                <Folder className="w-4 h-4 text-amber-500" />
                              )}
                              <span className="text-xs font-bold text-slate-200">
                                {lesson.title}
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                ({lessonLectures.length} recordings, {lessonDocs.length} PDFs)
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {isTeacher && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteLesson(lesson.id);
                                  }}
                                  className="text-slate-500 hover:text-rose-400 p-1"
                                  title="Delete Lesson Folder"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {isLessExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </div>
                          </div>

                          {/* Lesson Folder Content */}
                          {isLessExpanded && (
                            <div className="p-3 space-y-2">
                              {/* 1. Multiple Recorded Lectures inside this lesson */}
                              <div className="space-y-1.5">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1 flex items-center gap-1">
                                  <Video className="w-3 h-3 text-blue-400" />
                                  Recorded Lectures
                                </div>

                                {lessonLectures.length === 0 ? (
                                  <div className="text-[11px] text-slate-500 italic px-2 py-1">
                                    No lectures in this folder yet. Approved classroom recordings will appear here.
                                  </div>
                                ) : (
                                  lessonLectures.map((lec, idx) => {
                                    const isAccessible =
                                      isTeacher ||
                                      lec.is_free_preview ||
                                      hasCourseAccess(lec.course_id);

                                    return (
                                      <div
                                        key={lec.id}
                                        className="p-2.5 bg-learnova-navy-850/60 rounded-lg border border-slate-800/80 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group transition"
                                      >
                                        <div className="flex items-center gap-3">
                                          <div className="relative w-16 h-10 rounded bg-slate-900 overflow-hidden shrink-0 border border-slate-800">
                                            <img
                                              src={lec.thumbnail_url}
                                              alt={lec.title}
                                              className="w-full h-full object-cover"
                                            />
                                            <button
                                              onClick={() => isAccessible && onPlayLecture(lec)}
                                              className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                                            >
                                              <Play className="w-4 h-4 text-white fill-white" />
                                            </button>
                                          </div>

                                          <div>
                                            <div className="flex items-center gap-2">
                                              <span className="text-[10px] font-mono text-slate-400">
                                                #{lec.order_index || idx + 1}
                                              </span>
                                              <h5 className="text-xs font-semibold text-white">
                                                {lec.title}
                                              </h5>
                                              {lec.is_free_preview && (
                                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                                  Free Preview
                                                </span>
                                              )}
                                            </div>
                                            <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                                              <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3 text-slate-500" />
                                                {formatDuration(lec.duration_seconds)}
                                              </span>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                          {isTeacher && (
                                            <>
                                              {/* Reorder buttons */}
                                              <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
                                                <button
                                                  onClick={() =>
                                                    handleReorder(lesson.id, lec.id, 'up')
                                                  }
                                                  disabled={idx === 0}
                                                  className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                                                  title="Move Up"
                                                >
                                                  ▲
                                                </button>
                                                <button
                                                  onClick={() =>
                                                    handleReorder(lesson.id, lec.id, 'down')
                                                  }
                                                  disabled={idx === lessonLectures.length - 1}
                                                  className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                                                  title="Move Down"
                                                >
                                                  ▼
                                                </button>
                                              </div>

                                              {/* Move to another lesson */}
                                              <button
                                                onClick={() => {
                                                  setMovingLecture(lec);
                                                  setTargetLessonId(lesson.id);
                                                }}
                                                className="px-2 py-1 text-[10px] rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1"
                                                title="Move to another lesson"
                                              >
                                                <MoveRight className="w-3 h-3" />
                                                Move
                                              </button>
                                            </>
                                          )}

                                          {/* Watch / Unlock */}
                                          {isAccessible ? (
                                            <button
                                              onClick={() => onPlayLecture(lec)}
                                              className="px-3 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition"
                                            >
                                              <Play className="w-3 h-3 fill-current" />
                                              Watch
                                            </button>
                                          ) : (
                                            <button
                                              onClick={() =>
                                                onUnlockCourse && onUnlockCourse(lec.course_id)
                                              }
                                              className="px-2.5 py-1 rounded-lg bg-amber-600/20 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1"
                                            >
                                              <Lock className="w-3 h-3" />
                                              Unlock
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })
                                )}
                              </div>

                              {/* 2. PDF Documents inside this lesson */}
                              {lessonDocs.length > 0 && (
                                <div className="space-y-1 pt-2 border-t border-slate-900">
                                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1 flex items-center gap-1">
                                    <FileText className="w-3 h-3 text-emerald-400" />
                                    Lesson Study Notes & Handouts
                                  </div>

                                  {lessonDocs.map((doc) => (
                                    <div
                                      key={doc.id}
                                      className="px-3 py-2 bg-slate-900/60 rounded-lg border border-slate-800 flex items-center justify-between text-xs text-slate-300"
                                    >
                                      <div className="flex items-center gap-2 truncate">
                                        <FileText className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                                        <span className="truncate">{doc.title}</span>
                                        <span className="text-[10px] text-slate-500 font-mono">
                                          {doc.file_size || '2.4 MB'}
                                        </span>
                                      </div>

                                      <a
                                        href={doc.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-400 hover:text-blue-300 text-[11px] font-semibold flex items-center gap-1 shrink-0 ml-2"
                                      >
                                        <span>Download PDF</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL: ADD LESSON FOLDER */}
      {showAddLessonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl border border-slate-700 p-6 max-w-md w-full shadow-2xl animate-scaleIn">
            <h3 className="text-base font-bold text-white mb-3">Create New Lesson Topic Folder</h3>
            <p className="text-xs text-slate-400 mb-4">
              A lesson folder groups multiple live class recordings and study PDF handouts together.
            </p>
            <form onSubmit={handleCreateLesson} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Lesson Folder Title *</label>
                <input
                  type="text"
                  required
                  value={newLessonTitle}
                  onChange={(e) => setNewLessonTitle(e.target.value)}
                  placeholder="e.g. Reflection of Light & Mirror Equations"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Topic Description</label>
                <textarea
                  value={newLessonDesc}
                  onChange={(e) => setNewLessonDesc(e.target.value)}
                  placeholder="Key concepts, syllabus coverage..."
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddLessonModal(false)}
                  className="px-3.5 py-1.5 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MOVE LECTURE */}
      {movingLecture && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl border border-slate-700 p-6 max-w-md w-full shadow-2xl animate-scaleIn">
            <h3 className="text-base font-bold text-white mb-2">Move Lecture to Another Lesson</h3>
            <p className="text-xs text-slate-400 mb-4">
              Moving: <span className="text-white font-semibold">"{movingLecture.title}"</span>
            </p>

            <div className="space-y-3 text-xs">
              <label className="block text-slate-400 font-medium">Select Target Lesson Folder</label>
              <select
                value={targetLessonId}
                onChange={(e) => setTargetLessonId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                {allLessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.chapter_title ? `${l.chapter_title} → ` : ''}
                    {l.title}
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setMovingLecture(null)}
                  className="px-3.5 py-1.5 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleMoveLecture}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Confirm Move
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
