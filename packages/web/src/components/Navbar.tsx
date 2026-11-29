import React from 'react';
import { useAuth } from '../context/AuthContext';
import { BRAND, ROLE_LABELS } from '@learnova/shared';
import { LogOut, Bell, Building2, Menu } from 'lucide-react';

interface NavbarProps {
  onOpenMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenMobileMenu }) => {
  const { user, role, signOut } = useAuth();

  return (
    <header
      className="sticky top-0 z-40 bg-learnova-navy-900/95 backdrop-blur-md border-b border-slate-800"
      style={{
        paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
      }}
    >
      <div className="px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
        {/* Brand / Logo + Hamburger on Mobile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onOpenMobileMenu && (
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 -ml-1 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition"
              aria-label="Open mobile navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <img
            src="/logo.png"
            alt={BRAND.NAME}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-contain shadow-glow-blue border border-blue-500/30 shrink-0"
          />
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-lg sm:text-xl font-extrabold tracking-wider bg-gradient-to-r from-white via-slate-100 to-blue-400 bg-clip-text text-transparent">
                {BRAND.NAME}
              </span>
              <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Single Institute
              </span>
            </div>
            <p className="hidden md:block text-xs text-slate-400 font-medium tracking-wide">
              {BRAND.TAGLINE}
            </p>
          </div>
        </div>

        {/* Center: Institute Details (visible on desktop) */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/40 border border-slate-700/40 text-xs text-slate-300">
          <Building2 className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-semibold text-white">
            {typeof window !== 'undefined' && localStorage.getItem('learnova_institute_name')
              ? localStorage.getItem('learnova_institute_name')
              : BRAND.INSTITUTE_DEFAULT_NAME}
          </span>
          <span className="text-slate-500">|</span>
          <span className="text-blue-300 font-mono">{BRAND.INSTITUTE_CODE}</span>
        </div>

        {/* Right side Profile & Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          </button>

          <div className="h-6 w-px bg-slate-800 hidden sm:block" />

          {/* User profile capsule */}
          <div className="flex items-center gap-2 sm:gap-3">
            <img
              src={user?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=128&q=80'}
              alt={user?.full_name || 'User'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-blue-500/30 ring-2 ring-blue-500/10"
            />
            <div className="hidden sm:block text-left">
              <div className="text-sm font-semibold text-white leading-tight">
                {user?.full_name || 'Guest User'}
              </div>
              <div className="text-[11px] font-medium text-blue-400">
                {ROLE_LABELS[role]}
              </div>
            </div>

            <button
              onClick={() => signOut()}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
