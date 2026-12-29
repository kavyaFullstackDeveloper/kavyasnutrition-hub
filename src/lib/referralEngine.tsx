export type ReferralRole = 'coach' | 'client' | 'direct';

export interface CommissionResult {
  role: ReferralRole;
  rate: number;
  amount: number;
  label: string;
}

/**
 * Generates a deterministic unique ID using email or phone + role.
 * Coach format: KN-COACH-4821
 * Client format: KN-CL-9034
 */
export function generateUniqueMemberId(
  identifier: string,
  role: 'coach' | 'client'
): string {
  const clean = identifier.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 9000;
  }
  const suffix = String(1000 + Math.abs(hash));
  return role === 'coach' ? `KN-COACH-${suffix}` : `KN-CL-${suffix}`;
}

/**
 * Calculates payout commission based on referral ID prefix:
 * - KN-COACH-xxxx => 15% Coach Commission
 * - KN-CL-xxxx    => 5% Client Referral Reward
 * - Anything else => 0% (Direct to Kavyasnutrition)
 */
export function calculateReferralCommission(
  orderAmount: number,
  referralCode?: string | null
): CommissionResult {
  const code = (referralCode || '').trim().toUpperCase();

  if (code.startsWith('KN-COACH-')) {
    return {
      role: 'coach',
      rate: 0.15,
      amount: Number((orderAmount * 0.15).toFixed(2)),
      label: 'Coach Commission (15%)',
    };
  }

  if (code.startsWith('KN-CL-')) {
    return {
      role: 'client',
      rate: 0.05,
      amount: Number((orderAmount * 0.05).toFixed(2)),
      label: 'Client Referral Reward (5%)',
    };
  }

  return {
    role: 'direct',
    rate: 0,
    amount: 0,
    label: 'Direct (100% Kavyasnutrition)',
  };
}

/**
 * Builds a 1-click Google Calendar reminder link for both client & coach.
 */
export function buildGoogleCalendarUrl(params: {
  title: string;
  dateYmd: string; // e.g., 2026-12-30
  timeSlot: string; // e.g., 10:00 AM IST
  details: string;
}): string {
  const dateCompact = params.dateYmd.replace(/-/g, '');
  const startTime = params.timeSlot.includes('04:00 PM')
    ? '160000'
    : params.timeSlot.includes('06:30 PM')
    ? '183000'
    : params.timeSlot.includes('08:00 PM')
    ? '200000'
    : params.timeSlot.includes('11:30 AM')
    ? '113000'
    : '100000';
  const endHour = String(Number(startTime.slice(0, 2)) + 1).padStart(2, '0');
  const endTime = `${endHour}${startTime.slice(2)}`;

  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: params.title,
    dates: `${dateCompact}T${startTime}/${dateCompact}T${endTime}`,
    details: params.details,
    ctz: 'Asia/Kolkata',
  });

  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}
