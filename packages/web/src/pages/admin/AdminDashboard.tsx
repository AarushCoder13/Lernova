import React, { useState } from 'react';
import {
  Users,
  GraduationCap,
  BookMarked,
  DollarSign,
  Plus,
  Video,
  Radio,
  BookOpen,
  CalendarCheck2,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Edit2,
  Power,
  Search,
} from 'lucide-react';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { lmsService } from '../../lib/lmsService';
import { VirtualClassroom } from '../../components/classroom/VirtualClassroom';
import { HierarchicalLibrary } from '../../components/classroom/HierarchicalLibrary';
import {
  UserProfile,
  Course,
  Lecture,
  Classroom,
  LiveClass,
  Book,
  SubscriptionPlan,
  Subscription,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatDuration,
  normalizeIndianPhoneNumber,
} from '@learnova/shared';

interface AdminDashboardProps {
  currentTab: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentTab }) => {
  const [profiles, setProfiles] = useState(lmsService.getProfiles());
  const [courses, setCourses] = useState(lmsService.getCourses());
  const [lectures, setLectures] = useState(lmsService.getLectures());
  const [classrooms, setClassrooms] = useState<Classroom[]>(lmsService.getClassrooms());
  const [activeClassroom, setActiveClassroom] = useState<Classroom | null>(null);
  const [playingLecture, setPlayingLecture] = useState<Lecture | null>(null);
  const [liveClasses, setLiveClasses] = useState(lmsService.getLiveClasses());
  const [books, setBooks] = useState(lmsService.getBooks());
  const [attendance, setAttendance] = useState(lmsService.getAttendance());
  const [plans, setPlans] = useState(lmsService.getSubscriptionPlans());
  const [subscriptions, setSubscriptions] = useState(lmsService.getSubscriptions());
  const [payments] = useState(lmsService.getPayments());

  // Search & filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('');

  // Modals
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<UserProfile | null>(null);
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentPassword, setStudentPassword] = useState('student123');
  const [studentPhoto, setStudentPhoto] = useState('');
  const [studentCourseId, setStudentCourseId] = useState('');

  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [teacherName, setTeacherName] = useState('');
  const [teacherPhone, setTeacherPhone] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('teacher123');

  const [createdAccountInfo, setCreatedAccountInfo] = useState<{ role: string; name: string; phone: string; pass: string } | null>(null);

  const [showManualSubModal, setShowManualSubModal] = useState(false);
  const [subStudentId, setSubStudentId] = useState('');
  const [subType, setSubType] = useState<'plan' | 'course'>('plan');
  const [subPlanId, setSubPlanId] = useState('');
  const [subCourseId, setSubCourseId] = useState('');
  const [subDays, setSubDays] = useState(30);

  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const reloadData = () => {
    setProfiles(lmsService.getProfiles());
    setCourses(lmsService.getCourses());
    setLectures(lmsService.getLectures());
    setLiveClasses(lmsService.getLiveClasses());
    setBooks(lmsService.getBooks());
    setAttendance(lmsService.getAttendance());
    setPlans(lmsService.getSubscriptionPlans());
    setSubscriptions(lmsService.getSubscriptions());
  };

  const students = profiles.filter((p) => p.role === 'student');
  const teachers = profiles.filter((p) => p.role === 'teacher');

  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.phone_number.includes(searchTerm);
    return matchesSearch;
  });

  // --- STUDENT HANDLERS ---
  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const { normalized, valid, error } = normalizeIndianPhoneNumber(studentPhone);
    if (!valid) {
      showFeedback('error', error || 'Invalid Indian phone number.');
      return;
    }

    try {
      if (editingStudent) {
        lmsService.updateProfile(editingStudent.id, {
          full_name: studentName,
          phone_number: normalized,
          avatar_url: studentPhoto || editingStudent.avatar_url,
          enrolled_courses: studentCourseId ? [studentCourseId] : editingStudent.enrolled_courses,
        });
        if (studentPassword) {
          lmsService.setUserPassword(normalized, studentPassword);
        }
        showFeedback('success', `Student ${studentName} updated successfully.`);
      } else {
        const assignedPass = studentPassword.trim() || 'student123';
        lmsService.createStudent({
          full_name: studentName,
          phone_number: normalized,
          avatar_url: studentPhoto,
          enrolled_courses: studentCourseId ? [studentCourseId] : [],
          password: assignedPass,
        });
        setCreatedAccountInfo({
          role: 'Student / Scholar',
          name: studentName,
          phone: normalized,
          pass: assignedPass,
        });
        showFeedback('success', `Student account created! Mobile: ${normalized} | Password: ${assignedPass}`);
      }
      reloadData();
      setShowStudentModal(false);
      setEditingStudent(null);
      setStudentName('');
      setStudentPhone('');
      setStudentPassword('student123');
      setStudentPhoto('');
      setStudentCourseId('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      showFeedback('error', msg);
    }
  };

  const handleToggleStatus = (userId: string) => {
    try {
      const updated = lmsService.toggleAccountStatus(userId);
      showFeedback('success', `Account status changed to ${updated.account_status.toUpperCase()}.`);
      reloadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      showFeedback('error', msg);
    }
  };

  // --- TEACHER HANDLERS ---
  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const { normalized, valid, error } = normalizeIndianPhoneNumber(teacherPhone);
    if (!valid) {
      showFeedback('error', error || 'Invalid Indian phone number.');
      return;
    }

    try {
      const assignedPass = teacherPassword.trim() || 'teacher123';
      lmsService.createTeacher({
        full_name: teacherName,
        phone_number: normalized,
        password: assignedPass,
      });
      setCreatedAccountInfo({
        role: 'Faculty Instructor',
        name: teacherName,
        phone: normalized,
        pass: assignedPass,
      });
      showFeedback('success', `Faculty account created! Mobile: ${normalized} | Password: ${assignedPass}`);
      reloadData();
      setShowTeacherModal(false);
      setTeacherName('');
      setTeacherPhone('');
      setTeacherPassword('teacher123');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      showFeedback('error', msg);
    }
  };

  // --- SUBSCRIPTION HANDLERS ---
  const handleAssignManualSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subStudentId) {
      showFeedback('error', 'Please select a student.');
      return;
    }

    try {
      lmsService.assignSubscriptionManually({
        student_id: subStudentId,
        type: subType,
        plan_id: subType === 'plan' ? subPlanId || plans[0]?.id : undefined,
        course_id: subType === 'course' ? subCourseId || courses[0]?.id : undefined,
        duration_days: Number(subDays) || 30,
      });
      showFeedback('success', 'Subscription assigned successfully.');
      reloadData();
      setShowManualSubModal(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      showFeedback('error', msg);
    }
  };

  const handleExtendSub = (subId: string, days: number) => {
    try {
      lmsService.extendSubscription(subId, days);
      showFeedback('success', `Subscription extended by ${days} days.`);
      reloadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      showFeedback('error', msg);
    }
  };

  const handleCancelSub = (subId: string) => {
    try {
      lmsService.cancelSubscription(subId);
      showFeedback('success', 'Subscription cancelled.');
      reloadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      showFeedback('error', msg);
    }
  };

  const activeSubCount = subscriptions.filter((s) => s.status === 'active' && new Date(s.expiry_date).getTime() > Date.now()).length;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Institute Administration
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
              Admin & Operations
            </span>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Complete institutional control: students, faculty, course curriculum, recorded lessons, live classes, and subscriptions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setEditingStudent(null);
              setStudentName('');
              setStudentPhone('');
              setStudentPhoto('');
              setStudentCourseId('');
              setShowStudentModal(true);
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-glow-blue flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Student
          </button>
          <button
            onClick={() => setShowTeacherModal(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            Add Teacher
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
          }`}
        >
          {feedbackMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
          {feedbackMsg.text}
        </div>
      )}

      {/* KPI Overview */}
      {(currentTab === 'overview') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Enrolled Scholars"
            value={students.length}
            subtitle={`${students.filter((s) => s.account_status === 'active').length} active scholars`}
            icon={GraduationCap}
            glowColor="blue"
          />
          <StatCard
            title="Faculty & Teachers"
            value={teachers.length}
            subtitle="Verified instructors"
            icon={Users}
            glowColor="purple"
          />
          <StatCard
            title="Active Subscriptions"
            value={activeSubCount}
            subtitle="Monthly & Course Passes"
            icon={ShieldCheck}
            glowColor="emerald"
          />
          <StatCard
            title="Curriculum Courses"
            value={courses.length}
            subtitle={`${lectures.length} recorded lectures`}
            icon={BookMarked}
            glowColor="cyan"
          />
        </div>
      )}

      {/* 1. STUDENT DIRECTORY & MANAGEMENT */}
      {(currentTab === 'overview' || currentTab === 'students') && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-400" />
                Student Directory & Access Management
              </h2>
              <p className="text-xs text-slate-400">
                Create, edit profiles, toggle account status (active/disabled), and assign course curriculum.
              </p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 w-60"
              />
            </div>
          </div>

          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="bg-learnova-navy-850 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-4">Scholar</th>
                  <th className="p-4">Phone (E.164)</th>
                  <th className="p-4">Assigned Password</th>
                  <th className="p-4">Registered Date</th>
                  <th className="p-4">Account Status</th>
                  <th className="p-4">Assigned Courses</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <img
                        src={s.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=128&q=80'}
                        alt={s.full_name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-700"
                      />
                      <div>
                        <div className="font-bold text-white">{s.full_name}</div>
                        <div className="text-slate-400 text-[11px]">{s.email}</div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-slate-300">{s.phone_number}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 font-mono font-bold text-[11px]">
                        {lmsService.getUserPassword(s.phone_number)}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400">{formatDate(s.registration_date)}</td>
                    <td className="p-4">
                      <StatusBadge status={s.account_status} />
                    </td>
                    <td className="p-4 text-slate-300">
                      {s.enrolled_courses && s.enrolled_courses.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {s.enrolled_courses.map((cId) => (
                            <span key={cId} className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-mono">
                              {courses.find((c) => c.id === cId)?.code || cId}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500">None</span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditingStudent(s);
                          setStudentName(s.full_name);
                          setStudentPhone(s.phone_number);
                          setStudentPassword(lmsService.getUserPassword(s.phone_number));
                          setStudentPhoto(s.avatar_url || '');
                          setStudentCourseId(s.enrolled_courses?.[0] || '');
                          setShowStudentModal(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                        title="Edit Student"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-blue-400" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(s.id)}
                        className={`p-1.5 rounded-lg transition ${
                          s.account_status === 'active'
                            ? 'text-rose-400 hover:bg-rose-500/10'
                            : 'text-emerald-400 hover:bg-emerald-500/10'
                        }`}
                        title={s.account_status === 'active' ? 'Disable Account' : 'Reactivate Account'}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. FACULTY DIRECTORY */}
      {(currentTab === 'overview' || currentTab === 'teachers') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              Faculty & Instructors
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teachers.map((t) => (
              <div
                key={t.id}
                className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={t.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'}
                    alt={t.full_name}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white">{t.full_name}</h4>
                    <p className="text-xs text-slate-400 font-mono">{t.phone_number}</p>
                    <p className="text-[11px] text-blue-400">{t.email}</p>
                    <p className="text-[11px] text-amber-300 font-mono mt-0.5">
                      Password: <span className="font-bold">{lmsService.getUserPassword(t.phone_number)}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={t.account_status} />
                  <button
                    onClick={() => handleToggleStatus(t.id)}
                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
                    title="Toggle Teacher Status"
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. SUBSCRIPTIONS & PLANS MANAGEMENT */}
      {(currentTab === 'overview' || currentTab === 'subscriptions') && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Subscription Plans & Entitlement Management
              </h2>
              <p className="text-xs text-slate-400">
                Configure Monthly/Yearly plans, view active/expired subscribers, and grant or extend subscriptions manually.
              </p>
            </div>

            <button
              onClick={() => setShowManualSubModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Assign Subscription
            </button>
          </div>

          {/* Pricing Plans Config */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plans.map((plan) => (
              <div key={plan.id} className="glass-panel p-5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    {plan.type} Model
                  </span>
                  <span className="text-lg font-extrabold text-white">
                    {formatCurrency(plan.price)}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white mb-1">{plan.name}</h4>
                <p className="text-xs text-slate-400 mb-3">{plan.description}</p>
                <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800 flex justify-between">
                  <span>Duration: {plan.duration_days} Days</span>
                  <span className="text-emerald-400 font-medium">Active Plan</span>
                </div>
              </div>
            ))}
          </div>

          {/* Subscribers Table */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white">All Subscribers & Entitlements</h3>
            <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="bg-learnova-navy-850 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-4">Scholar</th>
                    <th className="p-4">Subscription Type</th>
                    <th className="p-4">Plan / Course Title</th>
                    <th className="p-4">Expiry Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {subscriptions.map((sub) => {
                    const isExpired = new Date(sub.expiry_date).getTime() < Date.now();
                    return (
                      <tr key={sub.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-semibold text-white">
                          <div>{sub.student_name || 'Scholar'}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{sub.student_phone}</div>
                        </td>
                        <td className="p-4 capitalize text-slate-300">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            sub.type === 'plan' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'
                          }`}>
                            {sub.type === 'plan' ? 'Institute Plan' : 'Course Subscription'}
                          </span>
                        </td>
                        <td className="p-4 font-medium text-slate-200">
                          {sub.plan_name || sub.course_title || 'Access Pass'}
                        </td>
                        <td className="p-4 text-slate-300 font-mono">
                          {formatDate(sub.expiry_date)}
                        </td>
                        <td className="p-4">
                          <StatusBadge status={isExpired ? 'expired' : sub.status} />
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => handleExtendSub(sub.id, 30)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 font-semibold text-[11px]"
                            title="Extend 30 Days"
                          >
                            +30 Days
                          </button>
                          {sub.status === 'active' && (
                            <button
                              onClick={() => handleCancelSub(sub.id)}
                              className="px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold text-[11px]"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. ATTENDANCE REPORTS */}
      {(currentTab === 'overview' || currentTab === 'attendance') && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CalendarCheck2 className="w-5 h-5 text-emerald-400" />
                Institute Attendance Reports
              </h2>
              <p className="text-xs text-slate-400">
                Complete institutional attendance logs with per-student monthly percentages.
              </p>
            </div>

            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="bg-learnova-navy-850 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Scholar</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {attendance
                    .filter((a) => !selectedCourseFilter || a.course_id === selectedCourseFilter)
                    .map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-mono text-slate-300">{formatDate(rec.date)}</td>
                        <td className="p-4 font-bold text-white">{rec.student_name}</td>
                        <td className="p-4 text-slate-300">{rec.course_title}</td>
                        <td className="p-4">
                          <StatusBadge status={rec.status} />
                        </td>
                        <td className="p-4 text-slate-400">{rec.notes || '—'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* IN-APP VIRTUAL CLASSROOM MONITORING */}
      {activeClassroom && (
        <VirtualClassroom
          classroom={activeClassroom}
          onEndClass={() => setActiveClassroom(null)}
          onLeaveClass={() => setActiveClassroom(null)}
        />
      )}

      {/* VIDEO PREVIEW MODAL */}
      {playingLecture && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel p-6 rounded-2xl border border-slate-700 max-w-3xl w-full space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">{playingLecture.title}</h3>
                <p className="text-xs text-slate-400">
                  {playingLecture.course_title} • {playingLecture.lesson_title || 'Lesson'}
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

      {/* 5. 5-LEVEL HIERARCHICAL LEARNING LIBRARY */}
      {(currentTab === 'overview' || currentTab === 'lectures') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-blue-400" />
                Curriculum Hierarchy & Recorded Lectures
              </h2>
              <p className="text-xs text-slate-400">
                5-Level Structure: Course → Subject → Chapter → Lesson Topic Folders → Recordings & Study PDFs
              </p>
            </div>
          </div>

          <HierarchicalLibrary
            isTeacher={true}
            onPlayLecture={(lec) => setPlayingLecture(lec)}
          />
        </div>
      )}

      {/* 6. IN-APP VIRTUAL CLASSROOMS SCHEDULE & MONITORING */}
      {(currentTab === 'overview' || currentTab === 'live_classes') && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Radio className="w-5 h-5 text-rose-400" />
              In-App Live Classrooms (WebRTC Egress Active)
            </h2>
            <p className="text-xs text-slate-400">
              Zero external Google Meet or Zoom dependency. Monitored directly via LiveKit WebRTC tokens.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classrooms.map((cls) => (
              <div key={cls.id} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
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
                <h4 className="text-sm font-bold text-white">{cls.title}</h4>
                <p className="text-xs text-slate-400">{cls.description}</p>
                <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    {formatDateTime(cls.scheduled_at)} ({cls.duration_minutes}m)
                  </span>
                  <button
                    onClick={() => setActiveClassroom(cls)}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-glow-blue transition"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Enter & Monitor</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. PAYMENTS AUDIT */}
      {(currentTab === 'overview' || currentTab === 'payments') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              Verified Razorpay Payment Transactions
            </h2>
            <span className="text-xs text-slate-400">Server-side HMAC verified transactions</span>
          </div>

          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="bg-learnova-navy-850 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-4">Transaction ID</th>
                    <th className="p-4">Scholar</th>
                    <th className="p-4">Item / Plan</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Provider</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Signature</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 font-mono text-slate-300">{p.id}</td>
                      <td className="p-4 font-bold text-white">{p.student_name}</td>
                      <td className="p-4 text-slate-300">{p.item_title}</td>
                      <td className="p-4 font-bold text-white">{formatCurrency(p.amount)}</td>
                      <td className="p-4 uppercase text-slate-400 font-semibold">{p.provider}</td>
                      <td className="p-4">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="p-4 font-mono text-[10px] text-emerald-400">
                        {p.signature ? 'Verified' : 'Pending'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ACCOUNT CREATED NOTIFICATION POPUP */}
      {createdAccountInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="glass-panel rounded-2xl border-2 border-emerald-500/50 p-6 max-w-md w-full shadow-2xl bg-learnova-navy-900 animate-scaleIn">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3 mx-auto">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-white mb-1 text-center">
              Account Created Successfully!
            </h3>
            <p className="text-xs text-slate-300 mb-4 text-center">
              Give these login credentials to the user so they can log in:
            </p>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 mb-4 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Name:</span>
                <span className="text-white font-sans font-bold">{createdAccountInfo.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Role:</span>
                <span className="text-blue-400 font-bold">{createdAccountInfo.role}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Mobile (+91):</span>
                <span className="text-emerald-400 font-bold">{createdAccountInfo.phone}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                <span className="text-slate-400">Login Password:</span>
                <span className="text-amber-400 font-bold text-sm bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                  {createdAccountInfo.pass}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `LEARNOVA Login Credentials:\nRole: ${createdAccountInfo.role}\nMobile: ${createdAccountInfo.phone}\nPassword: ${createdAccountInfo.pass}\nLogin at: http://localhost:5173/`
                  );
                  showFeedback('success', 'Credentials copied to clipboard!');
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-glow-blue"
              >
                Copy Credentials
              </button>
              <button
                type="button"
                onClick={() => setCreatedAccountInfo(null)}
                className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT STUDENT */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl border border-slate-700 p-6 max-w-md w-full shadow-2xl animate-scaleIn">
            <h3 className="text-base font-bold text-white mb-4">
              {editingStudent ? 'Edit Student Profile' : 'Register New Student'}
            </h3>
            <form onSubmit={handleSaveStudent} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Full Name</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter student full name"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Indian Phone Number (E.164)</label>
                <input
                  type="tel"
                  required
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="e.g. 9876543212 or +919876543212"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">
                  Assigned Login Password (Give this to student)
                </label>
                <input
                  type="text"
                  required
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  placeholder="e.g. student123"
                  className="w-full bg-slate-900 border border-amber-500/40 rounded-lg px-3 py-2 text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-400"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  The student will log in with their mobile number and this password.
                </p>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Profile Photo URL (Optional)</label>
                <input
                  type="url"
                  value={studentPhoto}
                  onChange={(e) => setStudentPhoto(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Assign Course</label>
                <select
                  value={studentCourseId}
                  onChange={(e) => setStudentCourseId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">None / Assign Later</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-glow-blue"
                >
                  {editingStudent ? 'Save Changes' : 'Create Scholar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD TEACHER */}
      {showTeacherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl border border-slate-700 p-6 max-w-md w-full shadow-2xl animate-scaleIn">
            <h3 className="text-base font-bold text-white mb-4">Add Faculty Instructor</h3>
            <form onSubmit={handleCreateTeacher} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Faculty Full Name</label>
                <input
                  type="text"
                  required
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="Enter faculty full name"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Indian Phone Number</label>
                <input
                  type="tel"
                  required
                  value={teacherPhone}
                  onChange={(e) => setTeacherPhone(e.target.value)}
                  placeholder="e.g. 9876543211"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">
                  Assigned Login Password (Give this to teacher)
                </label>
                <input
                  type="text"
                  required
                  value={teacherPassword}
                  onChange={(e) => setTeacherPassword(e.target.value)}
                  placeholder="e.g. teacher123"
                  className="w-full bg-slate-900 border border-amber-500/40 rounded-lg px-3 py-2 text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-400"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  The teacher will log in with their mobile number and this password.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowTeacherModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  Register Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ASSIGN SUBSCRIPTION */}
      {showManualSubModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl border border-slate-700 p-6 max-w-md w-full shadow-2xl animate-scaleIn">
            <h3 className="text-base font-bold text-white mb-4">Grant Subscription Manually</h3>
            <form onSubmit={handleAssignManualSub} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Select Student</label>
                <select
                  required
                  value={subStudentId}
                  onChange={(e) => setSubStudentId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Choose Student...</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.full_name} ({s.phone_number})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Subscription Model</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-slate-300">
                    <input
                      type="radio"
                      checked={subType === 'plan'}
                      onChange={() => setSubType('plan')}
                    />
                    Institute Plan (Monthly/Yearly)
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300">
                    <input
                      type="radio"
                      checked={subType === 'course'}
                      onChange={() => setSubType('course')}
                    />
                    Course-Specific Pass
                  </label>
                </div>
              </div>

              {subType === 'plan' ? (
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Plan</label>
                  <select
                    value={subPlanId}
                    onChange={(e) => setSubPlanId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({formatCurrency(p.price)})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Course</label>
                  <select
                    value={subCourseId}
                    onChange={(e) => setSubCourseId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Validity Duration (Days)</label>
                <input
                  type="number"
                  required
                  value={subDays}
                  onChange={(e) => setSubDays(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowManualSubModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  Activate Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
