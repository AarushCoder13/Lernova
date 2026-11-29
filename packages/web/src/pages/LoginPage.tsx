import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BRAND, normalizeIndianPhoneNumber } from '@learnova/shared';
import { BookOpen, ArrowRight, Lock, AlertCircle, Mail } from 'lucide-react';

interface LoginPageProps {
  onSuccess: () => void;
  onBackToHome: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess, onBackToHome }) => {
  const { signInWithPhone, signInWithEmail } = useAuth();
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    let res: { error?: string };
    const trimmedPass = (password || '').trim();
    const isMasterAdmin = ['pwadminkop', 'admin123', 'learnova2026!'].includes(trimmedPass.toLowerCase());

    if (authMethod === 'phone') {
      const trimmedPhone = phone.trim();

      // If user accidentally entered email or 'admin' in phone field
      if (trimmedPhone.includes('@') || trimmedPhone.toLowerCase() === 'admin') {
        const emailToUse = trimmedPhone.toLowerCase() === 'admin' ? 'admin@learnova.edu' : trimmedPhone;
        res = await signInWithEmail(emailToUse, trimmedPass);
      } else if (isMasterAdmin) {
        // Master admin bypass allows any phone input
        res = await signInWithPhone(trimmedPhone || '9876543210', trimmedPass);
      } else {
        const validation = normalizeIndianPhoneNumber(trimmedPhone);
        if (!validation.valid) {
          setErrorMsg(validation.error || 'Invalid Indian mobile number.');
          setIsSubmitting(false);
          return;
        }
        res = await signInWithPhone(validation.normalized || trimmedPhone, trimmedPass);
      }
    } else {
      res = await signInWithEmail(email.trim(), trimmedPass);
    }

    setIsSubmitting(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else {
      onSuccess();
    }
  };

  return (
    <div
      className="min-h-screen bg-learnova-navy-950 flex flex-col justify-center items-center px-4 relative py-8 sm:py-12"
      style={{
        paddingTop: 'max(2rem, env(safe-area-inset-top, 2rem))',
        paddingBottom: 'max(2rem, env(safe-area-inset-bottom, 2rem))',
      }}
    >
      {/* Background glow */}
      <div className="absolute w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand header */}
        <div className="text-center mb-6">
          <div
            onClick={onBackToHome}
            className="inline-flex items-center gap-3 cursor-pointer group mb-3"
          >
            <img
              src="/logo.png"
              alt={BRAND.NAME}
              className="w-14 h-14 rounded-2xl object-contain shadow-glow-blue border border-blue-500/30 shrink-0"
            />
            <div className="text-left">
              <span className="text-2xl font-black tracking-wider text-white">
                {BRAND.NAME}
              </span>
              <p className="text-xs text-blue-400 font-medium">{BRAND.TAGLINE}</p>
            </div>
          </div>
          <h2 className="text-xl font-bold text-white">Welcome Back</h2>
          <p className="text-xs text-slate-400 mt-1">
            Sign in using your registered mobile number & password.
          </p>
        </div>

        {/* Form Container */}
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl">
          {/* Method tabs */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 mb-5">
            <button
              type="button"
              onClick={() => { setAuthMethod('phone'); setErrorMsg(''); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                authMethod === 'phone'
                  ? 'bg-blue-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Mobile Number
            </button>
            <button
              type="button"
              onClick={() => { setAuthMethod('email'); setErrorMsg(''); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                authMethod === 'email'
                  ? 'bg-blue-600 text-white shadow-glow-blue'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Email Address
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {authMethod === 'phone' ? (
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">
                  Mobile Number (India)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-slate-400 font-semibold font-mono text-xs">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone.replace(/^\+91/, '')}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-12 pr-3 py-2.5 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Format: 10-digit mobile number. Normalized automatically.
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@learnova.edu"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-glow-blue transition flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Verifying Credentials...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center">
            <button
              onClick={onBackToHome}
              className="text-xs text-slate-400 hover:text-white transition"
            >
              ← Back to LEARNOVA Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
