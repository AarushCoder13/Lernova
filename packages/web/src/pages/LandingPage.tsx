import React from 'react';
import { BRAND } from '@learnova/shared';
import {
  BookOpen,
  Shield,
  UserCheck,
  Sparkles,
  ArrowRight,
  Layers,
  CalendarCheck2,
  CreditCard,
  Building2,
  CheckCircle,
} from 'lucide-react';

interface LandingPageProps {
  onEnterDashboard: () => void;
  onGoToLogin?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterDashboard, onGoToLogin }) => {
  const handleNavigateToLogin = () => {
    if (onGoToLogin) {
      onGoToLogin();
    } else {
      onEnterDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-learnova-navy-950 text-white flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Top Navigation */}
      <header
        className="border-b border-slate-800/80 bg-learnova-navy-900/60 backdrop-blur-md sticky top-0 z-50"
        style={{
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
        }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img
              src="/logo.png"
              alt={BRAND.NAME}
              className="w-9 h-9 sm:w-12 sm:h-12 rounded-2xl object-contain shadow-glow-blue border border-blue-500/30 shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-wider bg-gradient-to-r from-white via-slate-100 to-blue-400 bg-clip-text text-transparent">
                  {BRAND.NAME}
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  SaaS 2.0
                </span>
              </div>
              <p className="hidden sm:block text-xs text-slate-400 font-medium">{BRAND.TAGLINE}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handleNavigateToLogin}
              className="px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition"
            >
              Sign In
            </button>
            <button
              onClick={handleNavigateToLogin}
              className="hidden sm:flex px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-glow-blue items-center gap-2"
            >
              <span>Admin Access</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-16 pb-16 sm:pb-24 overflow-hidden">
        {/* Glow backdrop circles */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 text-center relative z-10 space-y-5 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[11px] sm:text-xs font-semibold text-blue-300">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400 shrink-0" />
            <span>Single-Institute Coaching & Learning Cloud</span>
          </div>

          <h1 className="text-3xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.15]">
            Transforming Coaching Operations.{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
              {BRAND.TAGLINE}
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            The next-generation coaching management platform built for institute owners, faculty, and scholars. Integrated attendance, batch scheduling, fee invoicing, and homework pipelines.
          </p>

          {/* Role Portals */}
          <div className="pt-8">
            <p className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-4">
              Institute Cloud Portals:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto text-left">
              {/* Admin Card */}
              <div
                onClick={handleNavigateToLogin}
                className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-purple-500/50 cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
                    Institute Admin
                  </h3>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-slate-400 mb-3">
                  Full control over batches, instructors, fee revenues, and broadcasts.
                </p>
                <div className="text-[11px] font-mono text-purple-400 bg-purple-500/10 px-2 py-1 rounded inline-block">
                  Institute Control & Security
                </div>
              </div>

              {/* Teacher Card */}
              <div
                onClick={handleNavigateToLogin}
                className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/50 cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                    Faculty & Teachers
                  </h3>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-slate-400 mb-3">
                  Record live attendance, assign problem sets, and upload lecture notes.
                </p>
                <div className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded inline-block">
                  Curriculum & Virtual Classroom
                </div>
              </div>

              {/* Student Card */}
              <div
                onClick={handleNavigateToLogin}
                className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-blue-500/50 cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors">
                    Student / Scholar
                  </h3>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-slate-400 mb-3">
                  View timetables, attendance history, homework submissions, and fee receipts.
                </p>
                <div className="text-[11px] font-mono text-blue-400 bg-blue-500/10 px-2 py-1 rounded inline-block">
                  Scholar Learning Portal
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="py-16 border-t border-slate-800/80 bg-learnova-navy-900/40">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Built Specifically for Single-Institute Scalability
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              Every tool your coaching academy needs to operate with institutional precision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-panel p-5 rounded-2xl border border-slate-800">
              <Layers className="w-8 h-8 text-blue-400 mb-3" />
              <h4 className="text-sm font-bold text-white mb-1">Batch Management</h4>
              <p className="text-xs text-slate-400">
                Segment scholars into cohorts with custom class timings, capacity limits, and teacher assignments.
              </p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800">
              <CalendarCheck2 className="w-8 h-8 text-emerald-400 mb-3" />
              <h4 className="text-sm font-bold text-white mb-1">Live Attendance</h4>
              <p className="text-xs text-slate-400">
                Instant one-tap register for present, late, absent, or excused statuses with live analytics.
              </p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800">
              <CreditCard className="w-8 h-8 text-cyan-400 mb-3" />
              <h4 className="text-sm font-bold text-white mb-1">Fee Invoicing</h4>
              <p className="text-xs text-slate-400">
                Track pending balances, overdue dues, automated receipts, and online settlement status.
              </p>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800">
              <Building2 className="w-8 h-8 text-purple-400 mb-3" />
              <h4 className="text-sm font-bold text-white mb-1">Dual Platform</h4>
              <p className="text-xs text-slate-400">
                Synchronized web dashboard and native Android app powered by Supabase PostgreSQL.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800 py-8 bg-learnova-navy-950 text-xs text-slate-500 text-center">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt={BRAND.NAME} className="w-5 h-5 rounded-md object-contain" />
            <span className="font-bold text-white">{BRAND.NAME}</span>
            <span>—</span>
            <span className="text-blue-400">{BRAND.TAGLINE}</span>
          </div>
          <p>© 2026 LEARNOVA Technologies. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
