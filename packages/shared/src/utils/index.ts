import { UserRole } from '../types/index';

/**
 * Normalizes Indian phone numbers to standard E.164 format (+91XXXXXXXXXX).
 * Strips whitespace, dashes, leading zeroes, and prepends +91 if needed.
 * Returns null if invalid 10-digit Indian mobile number.
 */
export function normalizeIndianPhoneNumber(rawPhone: string): { normalized: string; valid: boolean; error?: string } {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return { normalized: '', valid: false, error: 'Phone number is required.' };
  }

  // Remove all non-digits except a leading +
  const cleaned = rawPhone.trim().replace(/[\s\-()]/g, '');

  let digits = cleaned;
  if (digits.startsWith('+91')) {
    digits = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }

  // An Indian mobile number must be 10 digits starting with 6, 7, 8, or 9
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      normalized: '',
      valid: false,
      error: 'Please enter a valid 10-digit Indian mobile number (e.g., 9876543210).',
    };
  }

  return {
    normalized: `+91${digits}`,
    valid: true,
  };
}

export function formatCurrency(amount: number, currency: string = 'INR'): string {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '0m';
  const mins = Math.floor(seconds / 60);
  const remainingSecs = seconds % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  }
  return remainingSecs > 0 ? `${mins}m ${remainingSecs}s` : `${mins}m`;
}

export function getRoleBadgeClass(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'bg-purple-900/40 text-purple-300 border-purple-500/30';
    case 'teacher':
      return 'bg-emerald-900/40 text-emerald-300 border-emerald-500/30';
    case 'student':
      return 'bg-blue-900/40 text-blue-300 border-blue-500/30';
    default:
      return 'bg-slate-800 text-slate-300 border-slate-700';
  }
}

export function getStatusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case 'paid':
    case 'active':
    case 'present':
    case 'graded':
    case 'completed':
    case 'success':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    case 'pending':
    case 'upcoming':
    case 'submitted':
    case 'late':
    case 'live':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    case 'overdue':
    case 'absent':
    case 'dropped':
    case 'suspended':
    case 'disabled':
    case 'expired':
    case 'failed':
    case 'cancelled':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    default:
      return 'bg-slate-700/30 text-slate-300 border-slate-600/30';
  }
}

export function calculatePercentage(part: number, total: number): number {
  if (!total || total === 0) return 0;
  return Math.round((part / total) * 100);
}

export function isSubscriptionActive(expiryDate: string): boolean {
  if (!expiryDate) return false;
  return new Date(expiryDate).getTime() > Date.now();
}
