export const BRAND = {
  NAME: 'LEARNOVA',
  TAGLINE: 'Learning. Without Limits.',
  INSTITUTE_DEFAULT_NAME: 'Learnova Coaching Academy',
  INSTITUTE_CODE: 'LNV-2026',
  SUPPORT_EMAIL: 'support@learnova.edu',
  SUPPORT_PHONE: '+91 98765 00000',
  VERSION: '2.0.0',
} as const;

export const ROLES = {
  ADMIN: 'admin' as const,
  TEACHER: 'teacher' as const,
  STUDENT: 'student' as const,
};

export const ROLE_LABELS = {
  admin: 'Institute Admin',
  teacher: 'Faculty / Teacher',
  student: 'Student / Scholar',
} as const;

export const THEME_COLORS = {
  navyDark: '#0B0F19',
  navySurface: '#111827',
  navyCard: '#1E293B',
  navyBorder: '#334155',
  electricBlue: '#3B82F6',
  electricBlueHover: '#2563EB',
  electricGlow: '#60A5FA',
  accentCyan: '#06B6D4',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
} as const;

export const DEMO_CREDENTIALS = [
  {
    role: 'admin',
    phone: '+919876543210',
    email: 'admin@learnova.edu',
    name: 'Dr. Evelyn Reed (Director)',
    description: 'Admin Portal • Phone + Password',
  },
  {
    role: 'teacher',
    phone: '+919876543211',
    email: 'teacher@learnova.edu',
    name: 'Prof. Marcus Vance',
    description: 'Faculty • Physics & Mathematics',
  },
  {
    role: 'student',
    phone: '+919876543212',
    email: 'student@learnova.edu',
    name: 'Aarav Sharma',
    description: 'Scholar • Grade 12 Advanced Batch',
  },
] as const;

export const DEFAULT_SUBSCRIPTION_PLANS = [
  {
    id: 'plan-monthly',
    name: 'Learnova Pro Pass (Monthly)',
    type: 'monthly' as const,
    price: 1999,
    duration_days: 30,
    description: 'Unlimited access to all recorded lectures, live classes, and study PDF books across all subjects.',
    is_active: true,
  },
  {
    id: 'plan-yearly',
    name: 'Learnova Premier Scholar (Yearly)',
    type: 'yearly' as const,
    price: 14999,
    duration_days: 365,
    description: 'Complete academic year access with priority live doubt clearing, test series, and mentorship.',
    is_active: true,
  },
] as const;
