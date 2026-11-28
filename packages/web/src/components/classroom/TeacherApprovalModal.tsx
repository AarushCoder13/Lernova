import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  CheckCircle2,
  FileText,
  Plus,
  Trash2,
  FolderPlus,
  Layers,
  Sparkles,
  Eye,
  Clock,
  HardDrive,
  Save,
  Film,
  Image,
} from 'lucide-react';
import {
  ClassroomRecording,
  Course,
  Subject,
  Chapter,
  Lesson,
  TeacherApprovalPayload,
  formatDuration,
} from '@learnova/shared';
import { lmsService } from '../../lib/lmsService';

interface TeacherApprovalModalProps {
  isOpen: boolean;
  recording: ClassroomRecording | null;
  onClose: () => void;
  onApproved: (publishedLectureId: string) => void;
  onSaveDraft?: (recordingId: string) => void;
}

export const TeacherApprovalModal: React.FC<TeacherApprovalModalProps> = ({
  isOpen,
  recording,
  onClose,
  onApproved,
  onSaveDraft,
}) => {
  if (!isOpen || !recording) return null;

  // LMS Data
  const courses = lmsService.getCourses();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    recording.course_id || courses[0]?.id || ''
  );

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');

  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');

  // New lesson creation trigger
  const [isCreatingNewLesson, setIsCreatingNewLesson] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');

  // Editable fields
  const [title, setTitle] = useState(
    recording.proposed_title || recording.classroom_title || 'Live Classroom Recording'
  );
  const [description, setDescription] = useState(
    recording.proposed_description ||
      'Recorded lecture session from the LiveKit in-app classroom with full digital whiteboard synthesis.'
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    recording.thumbnail_url ||
      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80'
  );
  const [isFreePreview, setIsFreePreview] = useState(false);

  // Attached PDF materials
  const [attachedPdfs, setAttachedPdfs] = useState<string[]>(
    recording.attached_pdf_urls || ['https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf']
  );
  const [newPdfUrl, setNewPdfUrl] = useState('');

  // Video preview player state
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Cascade update: load subjects whenever selected course changes
  useEffect(() => {
    if (!selectedCourseId) return;
    const subs = lmsService.getSubjects(selectedCourseId);
    setSubjects(subs);
    if (subs.length > 0) {
      setSelectedSubjectId(subs[0].id);
    } else {
      setSelectedSubjectId('');
    }
  }, [selectedCourseId]);

  // Cascade update: load chapters whenever selected course changes
  useEffect(() => {
    if (!selectedCourseId) return;
    const chaps = lmsService.getChapters(selectedCourseId);
    setChapters(chaps);
    if (chaps.length > 0) {
      setSelectedChapterId(chaps[0].id);
    } else {
      setSelectedChapterId('');
    }
  }, [selectedCourseId, selectedSubjectId]);

  // Cascade update: load lessons whenever selected chapter changes
  useEffect(() => {
    if (!selectedChapterId) return;
    const less = lmsService.getLessons(selectedChapterId);
    setLessons(less);
    if (less.length > 0) {
      setSelectedLessonId(less[0].id);
      setIsCreatingNewLesson(false);
    } else {
      setSelectedLessonId('');
      setIsCreatingNewLesson(true);
    }
  }, [selectedChapterId]);

  const handleAddPdf = () => {
    if (!newPdfUrl.trim()) return;
    setAttachedPdfs((prev) => [...prev, newPdfUrl.trim()]);
    setNewPdfUrl('');
  };

  const handleRemovePdf = (index: number) => {
    setAttachedPdfs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleApproveAndPublish = async () => {
    if (!title.trim()) {
      setErrorMessage('Lecture title cannot be empty.');
      return;
    }
    if (!selectedCourseId) {
      setErrorMessage('Please select a course for this recording.');
      return;
    }
    if (isCreatingNewLesson && !newLessonTitle.trim()) {
      setErrorMessage('Please provide a title for the new lesson folder.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');

      let finalLessonId = selectedLessonId;
      if (isCreatingNewLesson && selectedChapterId) {
        const createdLesson = lmsService.addLesson({
          chapter_id: selectedChapterId,
          title: newLessonTitle.trim(),
          description: `Folder for ${title.trim()}`,
          order_index: lessons.length + 1,
        });
        finalLessonId = createdLesson.id;
      }

      const payload: TeacherApprovalPayload = {
        recording_id: recording.id,
        title: title.trim(),
        description: description.trim(),
        course_id: selectedCourseId,
        subject_id: selectedSubjectId,
        chapter_id: selectedChapterId,
        lesson_id: finalLessonId,
        thumbnail_url: thumbnailUrl,
        attached_pdf_urls: attachedPdfs,
        is_free_preview: isFreePreview,
        status: 'approved',
      };

      const publishedLecture = lmsService.approveAndPublishRecording(payload);
      onApproved(publishedLecture.id);
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Approval failed. Please check inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAsDraft = () => {
    try {
      lmsService.saveRecordingDraft({
        recording_id: recording.id,
        title: title.trim(),
        description: description.trim(),
        course_id: selectedCourseId,
        subject_id: selectedSubjectId,
        chapter_id: selectedChapterId,
        lesson_id: selectedLessonId,
        thumbnail_url: thumbnailUrl,
        attached_pdf_urls: attachedPdfs,
        is_free_preview: isFreePreview,
        status: 'draft',
      });
      if (onSaveDraft) onSaveDraft(recording.id);
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save draft.');
    }
  };

  const videoPreviewSrc =
    recording.processed_video_url ||
    recording.raw_video_url ||
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-learnova-navy-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden my-8 animate-fadeIn">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-900/40 via-learnova-navy-850 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">Lecture Recording Review & Approval</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Gated Workflow
                </span>
              </div>
              <p className="text-xs text-slate-400">
                This recording is kept private until you explicitly approve and assign it to the curriculum.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Container */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {errorMessage && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl">
              {errorMessage}
            </div>
          )}

          {/* Video Preview Player & Metadata Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex flex-col justify-center items-center relative aspect-video group">
              <video
                src={videoPreviewSrc}
                controls
                className="w-full h-full object-cover rounded-xl"
                poster={thumbnailUrl}
              />
              <div className="absolute top-2 left-2 px-2.5 py-1 rounded bg-black/60 backdrop-blur text-[11px] font-mono text-emerald-400 flex items-center gap-1.5 border border-white/10">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatDuration(recording.duration_seconds || 180)}</span>
              </div>
              <div className="absolute top-2 right-2 px-2.5 py-1 rounded bg-black/60 backdrop-blur text-[11px] font-mono text-slate-300 flex items-center gap-1.5 border border-white/10">
                <HardDrive className="w-3.5 h-3.5" />
                <span>{recording.file_size || '128.4 MB'}</span>
              </div>
            </div>

            <div className="bg-learnova-navy-850 p-4 rounded-xl border border-slate-800 space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  Recording Synthesis Details
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Classroom:</span>
                    <span className="text-slate-200 font-medium">
                      {recording.classroom_title || 'Advanced Quantum Mechanics'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Captured Tracks:</span>
                    <span className="text-slate-200">Teacher Cam + Mic + Whiteboard</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Egress Engine:</span>
                    <span className="text-emerald-400 font-mono">LiveKit Synchronized Egress</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Whiteboard Sync:</span>
                    <span className="text-slate-200">Vector Canvas Snapshot Integrated</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-950/40 border border-blue-900/60 rounded-xl text-[11px] text-blue-300">
                Notice: Students cannot view this recording until you assign it to a hierarchy slot and click
                "Approve & Publish".
              </div>
            </div>
          </div>

          {/* Form Fields: Title & Description */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Lecture Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="e.g. Wave-Particle Duality & Dual Slit Experiment"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Lecture Description & Key Takeaways
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                placeholder="Describe concepts covered, homework references, and exam significance..."
              />
            </div>
          </div>

          {/* 5-Level Hierarchy Selection (Course -> Subject -> Chapter -> Lesson) */}
          <div className="p-4 bg-learnova-navy-850 border border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400">
              <Layers className="w-4 h-4" />
              Hierarchical Placement (5-Level Learning Library)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Level 1: Course */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  1. Course *
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Level 2: Subject */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  2. Subject *
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {subjects.length > 0 ? (
                    subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))
                  ) : (
                    <option value="">General Physics / Core</option>
                  )}
                </select>
              </div>

              {/* Level 3: Chapter */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  3. Chapter *
                </label>
                <select
                  value={selectedChapterId}
                  onChange={(e) => setSelectedChapterId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Level 4: Lesson Folder / Category */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-medium text-slate-400">
                  4. Lesson / Topic Folder *
                </label>
                <button
                  type="button"
                  onClick={() => setIsCreatingNewLesson(!isCreatingNewLesson)}
                  className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  {isCreatingNewLesson ? 'Select Existing Lesson' : '+ Create New Lesson Folder'}
                </button>
              </div>

              {isCreatingNewLesson ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                    placeholder="Enter new lesson name (e.g. Reflection of Light)..."
                    className="flex-1 px-3 py-2 bg-slate-950 border border-blue-500/50 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-[10px] rounded border border-blue-500/30">
                    New Lesson
                  </span>
                </div>
              ) : (
                <select
                  value={selectedLessonId}
                  onChange={(e) => setSelectedLessonId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title} ({l.lectures_count || 1} recordings inside)
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Thumbnail & Free Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Image className="w-3.5 h-3.5 text-blue-400" />
                Custom Video Thumbnail URL
              </label>
              <input
                type="text"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                placeholder="https://..."
              />
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFreePreview}
                  onChange={(e) => setIsFreePreview(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-0 bg-slate-900 border-slate-700"
                />
                <span className="text-xs text-slate-300">
                  Allow Free Preview (Students without subscription can watch)
                </span>
              </label>
            </div>
          </div>

          {/* Attached PDF Materials & Handouts */}
          <div className="p-4 bg-learnova-navy-850 border border-slate-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-400" />
                Attach PDF Study Materials & Handouts (Multiple allowed)
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newPdfUrl}
                onChange={(e) => setNewPdfUrl(e.target.value)}
                placeholder="Paste PDF document URL (e.g. lecture-notes.pdf)..."
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleAddPdf}
                className="px-3.5 py-2 bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-600/30 rounded-lg text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Attach PDF
              </button>
            </div>

            {attachedPdfs.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {attachedPdfs.map((pdf, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3 py-2 bg-slate-900/60 rounded-lg border border-slate-800 text-xs text-slate-300"
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <FileText className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span className="truncate">{pdf}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePdf(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveAsDraft}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
            >
              <Save className="w-4 h-4 text-slate-400" />
              Save as Draft
            </button>

            <button
              type="button"
              onClick={handleApproveAndPublish}
              disabled={isSubmitting}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl shadow-glow-blue flex items-center gap-2 transition disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isSubmitting ? 'Publishing...' : 'Approve & Publish to Students'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
