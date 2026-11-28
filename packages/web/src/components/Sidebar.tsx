import React from 'react';
import { useAuth } from '../context/AuthContext';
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
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tabId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onTabChange }) => {
  const { role } = useAuth();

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

  return (
    <aside className="w-64 bg-learnova-navy-900 border-r border-slate-800 flex flex-col justify-between shrink-0 min-h-[calc(100vh-4rem-2.25rem)]">
      <div className="p-4 space-y-1">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-glow-blue shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Coaching Tagline footer */}
      <div className="p-4 border-t border-slate-800/80">
        <div className="p-3 rounded-xl bg-learnova-navy-850 border border-slate-800 text-center">
          <p className="text-xs font-semibold text-white">LEARNOVA</p>
          <p className="text-[10px] text-blue-400 font-medium">Learning. Without Limits.</p>
        </div>
      </div>
    </aside>
  );
};
