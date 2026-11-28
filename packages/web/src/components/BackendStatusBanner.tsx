import React from 'react';
import { useAuth } from '../context/AuthContext';
import { BRAND } from '@learnova/shared';
import { Sparkles, Database } from 'lucide-react';

export const BackendStatusBanner: React.FC = () => {
  const { isConfigured, user } = useAuth();

  return (
    <div className="bg-learnova-navy-850 border-b border-slate-800/80 px-4 py-2.5 text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: System Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/70 border border-slate-700/50">
            <Database className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-slate-400 font-medium">Database:</span>
            {isConfigured ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                Supabase Connected
              </span>
            ) : (
              <span className="text-blue-300 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
                Interactive Mode (Configure .env for Cloud)
              </span>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>{BRAND.NAME} v{BRAND.VERSION}</span>
          </div>
        </div>

        {/* Right: Active Identity Info */}
        {user && (
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">
              Logged In: <strong className="text-white capitalize">{user.role}</strong> ({user.full_name})
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
