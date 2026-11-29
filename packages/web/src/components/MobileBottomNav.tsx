import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  GraduationCap,
  BookMarked,
  Radio,
  Video,
  CalendarCheck2,
  Menu,
} from 'lucide-react';

interface MobileBottomNavProps {
  currentTab: string;
  onTabChange: (tabId: string) => void;
  onOpenDrawer: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onTabChange,
  onOpenDrawer,
}) => {
  const { role } = useAuth();

  const adminTabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: GraduationCap },
    { id: 'courses', label: 'Courses', icon: BookMarked },
    { id: 'live_classes', label: 'Live', icon: Radio },
  ];

  const teacherTabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'courses', label: 'Courses', icon: BookMarked },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
    { id: 'live_classes', label: 'Live', icon: Radio },
  ];

  const studentTabs = [
    { id: 'overview', label: 'Hub', icon: LayoutDashboard },
    { id: 'courses', label: 'Courses', icon: BookMarked },
    { id: 'lectures', label: 'Lectures', icon: Video },
    { id: 'live_classes', label: 'Live', icon: Radio },
  ];

  const primaryTabs = role === 'admin' ? adminTabs : role === 'teacher' ? teacherTabs : studentTabs;
  const isPrimaryActive = primaryTabs.some((t) => t.id === currentTab);

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-learnova-navy-900/95 backdrop-blur-xl border-t border-slate-800/80 px-2 py-1.5 flex items-center justify-around shadow-2xl safe-area-bottom"
      style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      aria-label="Mobile Navigation"
    >
      {primaryTabs.map((item) => {
        const Icon = item.icon;
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 min-w-[56px] ${
              isActive
                ? 'text-blue-400 font-bold scale-105'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            <div
              className={`p-1 rounded-xl transition ${
                isActive ? 'bg-blue-600/20 shadow-glow-blue border border-blue-500/30' : ''
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight leading-none">{item.label}</span>
          </button>
        );
      })}

      {/* "More" button to toggle full drawer */}
      <button
        onClick={onOpenDrawer}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 min-w-[56px] ${
          !isPrimaryActive
            ? 'text-blue-400 font-bold scale-105'
            : 'text-slate-400 hover:text-slate-200 font-medium'
        }`}
      >
        <div
          className={`p-1 rounded-xl transition relative ${
            !isPrimaryActive ? 'bg-blue-600/20 shadow-glow-blue border border-blue-500/30' : ''
          }`}
        >
          <Menu className={`w-5 h-5 ${!isPrimaryActive ? 'text-blue-400' : 'text-slate-400'}`} />
          {!isPrimaryActive && (
            <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          )}
        </div>
        <span className="text-[10px] mt-0.5 tracking-tight leading-none">More</span>
      </button>
    </nav>
  );
};
