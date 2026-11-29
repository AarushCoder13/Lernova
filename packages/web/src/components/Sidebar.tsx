import React from 'react';
import { useAuth } from '../context/AuthContext';
import { BRAND, ROLE_LABELS } from '@learnova/shared';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookMarked,
  Video,
  Radio,
  BookOpen,
  CalendarCheck2,
  CreditCard,
  Receipt,
  User,
  ShieldCheck,
  X,
  LogOut,
  Building2,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tabId: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  isOpen = false,
  onClose,
}) => {
  const { user, role, signOut } = useAuth();

  const adminNav = [
    { id: 'overview', label: 'Institute Overview', icon: LayoutDashboard },
    { id: 'students', label: 'Student Directory', icon: GraduationCap },
    { id: 'teachers', label: 'Faculty Directory', icon: Users },
    { id: 'courses', label: 'Courses & Chapters', icon: BookMarked },
    { id: 'lectures', label: 'Recorded Lectures', icon: Video },
    { id: 'live_classes', label: 'Live Classes', icon: Radio },
    { id: 'books', label: 'PDF Books & Notes', icon: BookOpen },
    { id: 'attendance', label: 'Attendance Reports', icon: CalendarCheck2 },
    { id: 'subscriptions', label: 'Subscriptions & Plans', icon: ShieldCheck },
    { id: 'payments', label: 'Payment Transactions', icon: CreditCard },
  ];

  const teacherNav = [
    { id: 'overview', label: 'Faculty Overview', icon: LayoutDashboard },
    { id: 'courses', label: 'My Assigned Courses', icon: BookMarked },
    { id: 'attendance', label: 'Mark Attendance', icon: CalendarCheck2 },
    { id: 'lectures', label: 'Recorded Lectures', icon: Video },
    { id: 'live_classes', label: 'Schedule Live Classes', icon: Radio },
    { id: 'books', label: 'Upload PDF Books', icon: BookOpen },
  ];

  const studentNav = [
    { id: 'overview', label: 'Scholar Hub', icon: LayoutDashboard },
    { id: 'courses', label: 'My Courses', icon: BookMarked },
    { id: 'lectures', label: 'Recorded Lectures', icon: Video },
    { id: 'live_classes', label: 'Live Classes', icon: Radio },
    { id: 'books', label: 'PDF Books & Notes', icon: BookOpen },
    { id: 'attendance', label: 'My Attendance', icon: CalendarCheck2 },
    { id: 'subscriptions', label: 'Subscriptions & Plans', icon: ShieldCheck },
    { id: 'payments', label: 'Payment Receipts', icon: Receipt },
    { id: 'profile', label: 'Student Profile', icon: User },
  ];

  const navItems = role === 'admin' ? adminNav : role === 'teacher' ? teacherNav : studentNav;

  const handleSelect = (tabId: string) => {
    onTabChange(tabId);
    if (onClose) {
      onClose();
    }
  };

  const navContent = (
    <>
      <div className="p-4 space-y-1 overflow-y-auto flex-1">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
              <span className="truncate text-left flex-1">{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-glow-blue shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Coaching Tagline footer */}
      <div className="p-4 border-t border-slate-800/80 mt-auto shrink-0 space-y-2">
        <div className="p-3 rounded-xl bg-learnova-navy-850 border border-slate-800 text-center">
          <p className="text-xs font-semibold text-white">{BRAND.NAME}</p>
          <p className="text-[10px] text-blue-400 font-medium">{BRAND.TAGLINE}</p>
        </div>

        {/* Mobile quick sign out */}
        {isOpen && (
          <button
            onClick={() => {
              if (onClose) onClose();
              signOut();
            }}
            className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* 1. Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex w-64 bg-learnova-navy-900 border-r border-slate-800 flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)]">
        {navContent}
      </aside>

      {/* 2. Mobile Slide-in Drawer */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex animate-fadeIn">
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* Drawer container */}
          <div className="relative w-80 max-w-[85vw] bg-learnova-navy-900 border-r border-slate-800 h-full flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-left duration-250">
            {/* Drawer Header */}
            <div
              className="p-4 border-b border-slate-800 flex items-center justify-between"
              style={{
                paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))',
              }}
            >
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt={BRAND.NAME}
                  className="w-9 h-9 rounded-xl object-contain shadow-glow-blue border border-blue-500/30"
                />
                <div>
                  <div className="text-sm font-bold text-white">{BRAND.NAME}</div>
                  <div className="text-[10px] text-blue-400 font-medium">{ROLE_LABELS[role]}</div>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Profile summary on mobile */}
            <div className="px-4 py-3 bg-slate-800/30 border-b border-slate-800/80 flex items-center gap-3">
              <img
                src={user?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=128&q=80'}
                alt={user?.full_name || 'User'}
                className="w-8 h-8 rounded-full object-cover border border-blue-500/30"
              />
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-white truncate">
                  {user?.full_name || 'Guest User'}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {user?.phone_number || user?.email || 'Single Institute'}
                </div>
              </div>
            </div>

            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
