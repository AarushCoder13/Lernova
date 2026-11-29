import React, { useState } from 'react';
import {
  Video,
  Radio,
  BookOpen,
  CalendarCheck2,
  ShieldCheck,
  CreditCard,
  Clock,
  Play,
  CheckCircle2,
  ExternalLink,
  Lock,
  User,
  Receipt,
  Download,
  AlertCircle,
  XCircle,
} from 'lucide-react';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { lmsService } from '../../lib/lmsService';
import { useAuth } from '../../context/AuthContext';
import { VirtualClassroom } from '../../components/classroom/VirtualClassroom';
import { HierarchicalLibrary } from '../../components/classroom/HierarchicalLibrary';
import {
  Lecture,
  Classroom,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatDuration,
} from '@learnova/shared';

interface StudentDashboardProps {
  currentTab: string;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ currentTab }) => {
  const { user } = useAuth();
  const studentId = user?.id || 'usr-student-1';

  const [courses] = useState(lmsService.getCourses());
  const [lectures] = useState(lmsService.getLectures());
  const [classrooms] = useState<Classroom[]>(lmsService.getClassrooms());
  const [activeClassroom, setActiveClassroom] = useState<Classroom | null>(null);
  const [books] = useState(lmsService.getBooks());
  const [plans] = useState(lmsService.getSubscriptionPlans());
  const [subscriptions, setSubscriptions] = useState(lmsService.getSubscriptions(studentId));
  const [payments, setPayments] = useState(lmsService.getPayments(studentId));
  const [attendance] = useState(lmsService.getAttendance({ studentId }));
  const monthlyReport = lmsService.getStudentMonthlyAttendance(studentId);

  // Active video player state
  const [activeLecture, setActiveLecture] = useState<Lecture | null>(null);
  const [watchedSecs, setWatchedSecs] = useState<Record<string, number>>({});
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

  // Razorpay Checkout Modal
  const [checkoutItem, setCheckoutItem] = useState<{
    type: 'plan' | 'course';
    title: string;
    amount: number;
    planId?: string;
    courseId?: string;
  } | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const handleMarkWatched = (lec: Lecture) => {
    setCompletedMap((prev) => ({ ...prev, [lec.id]: true }));
    lmsService.updateLectureProgress(lec.id, studentId, lec.duration_seconds, true);
    showFeedback('success', `Completed "${lec.title}"! Progress recorded.`);
  };

  const handleRazorpayTestCheckout = async () => {
    if (!checkoutItem) return;
    setIsProcessingPayment(true);

    try {
      // Simulate Razorpay Gateway Order Creation & Signature Generation
      const testOrderId = `order_LNV_${Date.now()}`;
      const testPaymentId = `pay_LNV_${Math.random().toString(36).substring(5)}`;
      const testSignature = `sig_verified_${Date.now()}`;

      // Server-side verification simulation
      const res = await lmsService.processRazorpayPayment({
        student_id: studentId,
        amount: checkoutItem.amount,
        type: checkoutItem.type,
        plan_id: checkoutItem.planId,
        course_id: checkoutItem.courseId,
        order_id: testOrderId,
        payment_id: testPaymentId,
        signature: testSignature,
      });

      setIsProcessingPayment(false);

      if (res.success) {
        showFeedback('success', `Payment verified! Active subscription granted for ${checkoutItem.title}.`);
        setSubscriptions(lmsService.getSubscriptions(studentId));
        setPayments(lmsService.getPayments(studentId));
        setCheckoutItem(null);
      } else {
        showFeedback('error', res.error || 'Payment signature verification failed.');
      }
    } catch (err: unknown) {
      setIsProcessingPayment(false);
      const msg = err instanceof Error ? err.message : 'Checkout failed';
      showFeedback('error', msg);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Scholar Learning Hub
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Student Space
            </span>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Access recorded lessons, join scheduled live classes, study PDF notes, and manage active subscriptions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Attendance: <strong className="text-white">{monthlyReport.percentage}%</strong></span>
          </div>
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
            title="Monthly Attendance"
            value={`${monthlyReport.percentage}%`}
            subtitle={`${monthlyReport.present_count} of ${monthlyReport.total_sessions} sessions`}
            icon={CalendarCheck2}
            trend={{ value: 'Above 80% criteria', isPositive: true }}
            glowColor="emerald"
          />
          <StatCard
            title="Enrolled Courses"
            value={courses.length}
            subtitle="Full academic curriculum"
            icon={BookOpen}
            glowColor="blue"
          />
          <StatCard
            title="Recorded Lessons"
            value={lectures.length}
            subtitle="Available on-demand"
            icon={Video}
            glowColor="purple"
          />
          <StatCard
            title="Subscription Status"
            value={subscriptions.some((s) => s.status === 'active' && new Date(s.expiry_date).getTime() > Date.now()) ? 'Active' : 'Expired'}
            subtitle={subscriptions[0] ? `Renews ${formatDate(subscriptions[0].expiry_date)}` : 'No plan active'}
            icon={ShieldCheck}
            glowColor={subscriptions.some((s) => s.status === 'active' && new Date(s.expiry_date).getTime() > Date.now()) ? 'emerald' : 'cyan'}
          />
        </div>
      )}

      {/* IN-APP VIRTUAL CLASSROOM (NO EXTERNAL LINKS) */}
      {activeClassroom && (
        <VirtualClassroom
          classroom={activeClassroom}
          onEndClass={() => setActiveClassroom(null)}
          onLeaveClass={() => setActiveClassroom(null)}
        />
      )}

      {/* 1. RECORDED LECTURES & 5-LEVEL HIERARCHY */}
      {(currentTab === 'overview' || currentTab === 'lectures') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Video className="w-5 h-5 text-blue-400" />
              Curriculum Library & Recorded Lectures
            </h2>
            <span className="text-xs text-slate-400">5-Level Structured Hierarchy</span>
          </div>

          {/* Active Player Modal / Pane */}
          {activeLecture && (
            <div className="glass-panel p-5 rounded-2xl border border-blue-500/40 shadow-glow-blue space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-blue-400">{activeLecture.course_title}</span>
                <button
                  onClick={() => setActiveLecture(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✕ Close Stream
                </button>
              </div>

              <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-slate-700">
                <video
                  src={activeLecture.video_url}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div>
                  <h3 className="text-sm font-bold text-white">{activeLecture.title}</h3>
                  <p className="text-xs text-slate-400">{activeLecture.description}</p>
                </div>

                <button
                  onClick={() => handleMarkWatched(activeLecture)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    completedMap[activeLecture.id]
                      ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/30'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {completedMap[activeLecture.id] ? 'Completed ✓' : 'Mark as Watched'}
                </button>
              </div>
            </div>
          )}

          <HierarchicalLibrary
            isTeacher={false}
            studentId={studentId}
            onPlayLecture={(lec) => setActiveLecture(lec)}
            onUnlockCourse={(courseId) => {
              const crs = courses.find((c) => c.id === courseId);
              setCheckoutItem({
                type: 'course',
                title: crs?.title || 'Course Access',
                amount: crs?.price || 3999,
                courseId,
              });
            }}
          />
        </div>
      )}

      {/* 2. IN-APP LIVE CLASSROOMS */}
      {(currentTab === 'overview' || currentTab === 'live_classes') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Radio className="w-5 h-5 text-rose-400" />
                In-App Live Classrooms (No External Links)
              </h2>
              <p className="text-xs text-slate-400">
                Direct WebRTC connection with LiveKit audio, camera, digital whiteboard & raise-hand interaction.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classrooms.map((cls) => {
              const hasAccess = lmsService.hasActiveAccess(studentId, cls.course_id);
              return (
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

                  <div className="flex items-center justify-between text-xs text-slate-300 pt-3 border-t border-slate-800">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-400" />
                      {formatDateTime(cls.scheduled_at)} ({cls.duration_minutes}m)
                    </span>

                    {hasAccess ? (
                      <button
                        onClick={() => setActiveClassroom(cls)}
                        className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
                      >
                        <Radio className="w-3.5 h-3.5 animate-pulse" />
                        <span>Enter Classroom</span>
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          setCheckoutItem({
                            type: 'course',
                            title: cls.course_title || 'Course',
                            amount: 3999,
                            courseId: cls.course_id,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1"
                      >
                        <Lock className="w-3 h-3" />
                        <span>Subscribe to Join</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. PDF BOOKS & STUDY MATERIALS */}
      {(currentTab === 'overview' || currentTab === 'books') && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            Study Books & Lecture Notes (PDF)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {books.map((b) => {
              const hasAccess = lmsService.hasActiveAccess(studentId, b.course_id);
              return (
                <div key={b.id} className="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">{b.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {b.course_title} • {b.subject} • {b.file_size}
                    </p>
                  </div>

                  {hasAccess ? (
                    <a
                      href={b.file_path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 text-xs font-semibold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </a>
                  ) : (
                    <button
                      onClick={() =>
                        setCheckoutItem({
                          type: 'course',
                          title: b.course_title || 'Course',
                          amount: 3999,
                          courseId: b.course_id,
                        })
                      }
                      className="px-2.5 py-1 rounded bg-slate-800 text-amber-400 text-xs font-semibold flex items-center gap-1"
                    >
                      <Lock className="w-3 h-3" />
                      Locked
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. ATTENDANCE HISTORY */}
      {(currentTab === 'overview' || currentTab === 'attendance') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <CalendarCheck2 className="w-5 h-5 text-emerald-400" />
              Attendance Record & Percentage
            </h2>
            <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              {monthlyReport.percentage}% Monthly Rate
            </div>
          </div>

          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-left text-xs">
                <thead className="bg-learnova-navy-850 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-4">Session Date</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {attendance.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 font-mono text-slate-300">{formatDate(rec.date)}</td>
                      <td className="p-4 font-semibold text-white">{rec.course_title}</td>
                      <td className="p-4">
                        <StatusBadge status={rec.status} />
                      </td>
                      <td className="p-4 text-slate-400">{rec.notes || 'Recorded on time'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. SUBSCRIPTION PLANS & STORE */}
      {(currentTab === 'overview' || currentTab === 'subscriptions') && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Subscription Plans & Entitlements
            </h2>
            <p className="text-xs text-slate-400">
              LEARNOVA supports both Monthly/Yearly Institute passes and Course-Specific subscriptions simultaneously.
            </p>
          </div>

          {/* Active Subscriptions */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">My Active Subscriptions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subscriptions.map((sub) => {
                const isExpired = new Date(sub.expiry_date).getTime() < Date.now();
                return (
                  <div key={sub.id} className="glass-panel p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white">
                        {sub.plan_name || sub.course_title}
                      </span>
                      <StatusBadge status={isExpired ? 'expired' : sub.status} />
                    </div>
                    <div className="text-[11px] text-slate-400 flex justify-between">
                      <span>Expires: <strong className="text-white">{formatDate(sub.expiry_date)}</strong></span>
                      <span className="capitalize text-blue-400 font-mono">{sub.type} Pass</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Available Plans for Purchase */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Available Institute Passes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plans.map((p) => (
                <div key={p.id} className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold uppercase text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10">
                        {p.type}
                      </span>
                      <span className="text-lg font-extrabold text-white">
                        {formatCurrency(p.price)}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">{p.name}</h4>
                    <p className="text-xs text-slate-400 mb-4">{p.description}</p>
                  </div>

                  <button
                    onClick={() =>
                      setCheckoutItem({
                        type: 'plan',
                        title: p.name,
                        amount: p.price,
                        planId: p.id,
                      })
                    }
                    className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-glow-blue flex items-center justify-center gap-1.5"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Subscribe via Razorpay Test</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. PAYMENT RECEIPTS */}
      {(currentTab === 'overview' || currentTab === 'payments') && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-400" />
            Payment Invoices & Receipts
          </h2>

          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="bg-learnova-navy-850 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-4">Receipt ID</th>
                    <th className="p-4">Item Title</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Provider</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 font-mono text-slate-300">{p.id}</td>
                      <td className="p-4 font-semibold text-white">{p.item_title}</td>
                      <td className="p-4 font-bold text-white">{formatCurrency(p.amount)}</td>
                      <td className="p-4 text-slate-400">{formatDate(p.created_at)}</td>
                      <td className="p-4">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="p-4 uppercase text-slate-400 font-semibold">{p.provider}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. STUDENT PROFILE TAB */}
      {(currentTab === 'profile') && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 max-w-xl mx-auto space-y-4">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80'}
              alt={user?.full_name}
              className="w-16 h-16 rounded-full object-cover border-2 border-blue-500"
            />
            <div>
              <h3 className="text-lg font-bold text-white">{user?.full_name}</h3>
              <p className="text-xs text-blue-400 font-mono">{user?.phone_number}</p>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-500">Registration Date:</span>
              <span>{formatDate(user?.registration_date || new Date().toISOString())}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-500">Account Status:</span>
              <StatusBadge status={user?.account_status || 'active'} />
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-500">Enrolled Courses:</span>
              <span>Advanced Quantum Mechanics (PHY-401), Calculus (MTH-302)</span>
            </div>
          </div>
        </div>
      )}

      {/* RAZORPAY TEST PAYMENT MODAL */}
      {checkoutItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl border border-slate-700 p-6 max-w-sm w-full shadow-2xl animate-scaleIn text-center">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 mx-auto flex items-center justify-center mb-3">
              <CreditCard className="w-6 h-6" />
            </div>

            <div className="inline-block px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase mb-2">
              Razorpay Checkout (Test Mode)
            </div>

            <h3 className="text-base font-bold text-white mb-1">{checkoutItem.title}</h3>
            <p className="text-xs text-slate-400 mb-4">
              Cryptographic server-side HMAC signature verification test.
            </p>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-lg font-black text-white mb-4">
              {formatCurrency(checkoutItem.amount)}
            </div>

            <div className="flex gap-2 justify-center">
              <button
                type="button"
                disabled={isProcessingPayment}
                onClick={() => setCheckoutItem(null)}
                className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isProcessingPayment}
                onClick={handleRazorpayTestCheckout}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-glow-blue flex items-center gap-1.5"
              >
                {isProcessingPayment ? 'Verifying Signature...' : 'Confirm Test Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
