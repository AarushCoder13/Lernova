import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Building2, User, ArrowRight } from 'lucide-react';

interface NamePromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NamePromptModal: React.FC<NamePromptModalProps> = ({ isOpen, onClose }) => {
  const { user, role, updateCurrentUser } = useAuth();
  const [fullName, setFullName] = useState('');
  const [instituteName, setInstituteName] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('learnova_institute_name') || '' : '')
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();
    if (!trimmed) return;

    setIsSubmitting(true);
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('learnova_user_name', trimmed);
        localStorage.setItem('learnova_name_configured', 'true');
        if (instituteName && instituteName.trim()) {
          localStorage.setItem('learnova_institute_name', instituteName.trim());
        }
      }
      updateCurrentUser({ full_name: trimmed });
      onClose();
    } catch (err) {
      console.warn('Profile name saved with non-fatal notice:', err);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-learnova-navy-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Glow corner */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center mx-auto mb-3 shadow-glow-blue">
            <Sparkles className="w-7 h-7 text-blue-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Welcome to LEARNOVA</h2>
          <p className="text-xs text-slate-400 mt-1">
            Please enter your name to personalize your portal and certificates.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Your Full Name <span className="text-blue-400">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                autoFocus
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name (e.g. Aarush)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {role === 'admin' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Coaching / Institute Name (Optional)
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={instituteName}
                  onChange={(e) => setInstituteName(e.target.value)}
                  placeholder="e.g. LEARNOVA Institute"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!fullName.trim() || isSubmitting}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-glow-blue transition flex items-center justify-center gap-2 disabled:opacity-50 mt-4 cursor-pointer"
          >
            <span>{isSubmitting ? 'Saving Profile...' : 'Save & Enter Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
