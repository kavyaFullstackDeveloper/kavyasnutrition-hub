
// src/lib/auth/roles.ts
// Centralized Role & Super Admin Access Control for Kavyasnutrition Hub

export type UserRole =
  | 'super_admin'
  | 'lead_nutritionist'
  | 'junior_nutritionist'
  | 'partner_lead'
  | 'partner_junior'
  | 'client';

/**
 * Primary Super Admin Whitelist.
 * Any additional Co-Admins granted `role = 'super_admin'` in Supabase `profiles`
 * will also pass `isSuperAdmin()`.
 */
export const SUPER_ADMIN_EMAILS = [
  'kavyasnutrition@gmail.com',
  'kavya.why@gmail.com',
  'gvkishore5963@gmail.com',
] as const;

export function isSuperAdmin(email?: string | null, role?: string | null): boolean {
  if (role === 'super_admin') return true;
  if (!email) return false;
  return SUPER_ADMIN_EMAILS.includes(email.trim().toLowerCase() as (typeof SUPER_ADMIN_EMAILS)[number]);
}

export function isNutritionist(role?: string | null, email?: string | null): boolean {
  if (isSuperAdmin(email, role)) return true;
  return (
    role === 'lead_nutritionist' ||
    role === 'junior_nutritionist' ||
    role === 'partner_lead'
  );
}
