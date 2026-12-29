'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, ShieldCheck, ArrowLeft, CreditCard, ExternalLink } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import PendingUpiVerifications from '@/components/admin/PendingUpiVerifications';

const SUPER_ADMIN_EMAILS = [
  'kavya.why@gmail.com',
  'kavyasnutrition@gmail.com',
  'gvkishore5963@gmail.com',
];
const SUPER_ADMIN_PHONES = ['9553591993', '6301915579'];

export default function AdminDashboardPage() {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        // 1. Check real Supabase Auth FIRST
        const supabase = createClient();
        if (supabase) {
          const {
            data: { user },
          } = await supabase.auth.getUser();

          const email = (user?.email || '').toLowerCase().trim();
          if (email && SUPER_ADMIN_EMAILS.includes(email)) {
            setAuthorized(true);
            setAdminEmail(email);
            localStorage.setItem('kh_user_email', email);
            localStorage.setItem('kh_subscription_tier', 'admin');
            window.dispatchEvent(new Event('kh-auth-changed'));
            return;
          }
        }

        // 2. Fallback to local session email / phone
        const localEmail = (localStorage.getItem('kh_user_email') || '').toLowerCase().trim();
        const localPhone = (localStorage.getItem('kh_user_phone') || '').replace(/\D/g, '');
        const isLocalAdmin =
          SUPER_ADMIN_EMAILS.includes(localEmail) ||
          SUPER_ADMIN_PHONES.some((p) => localPhone.endsWith(p));

        if (isLocalAdmin) {
          setAuthorized(true);
          setAdminEmail(localEmail || localPhone);
          localStorage.setItem('kh_subscription_tier', 'admin');
          window.dispatchEvent(new Event('kh-auth-changed'));
        }
      } finally {
        setChecking(false);
      }
    };

    checkAccess();
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#1B3B2B]/60">
        Verifying Super Admin credentials…
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="wellness-card p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
            Restricted Admin Vault
          </h1>
          <p className="text-xs text-[#1B3B2B]/70">
            This payment verification queue is strictly restricted to authorized Super
            Admins. Please sign in with an approved admin account.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ED8053]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Super Admin Verified ({adminEmail})
          </span>
          <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B]">
            Owner Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Review incoming UPI UTR submissions, approve payments, unlock client packages,
            and track referral commissions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/checkout?package=diabetes-remission&currency=INR"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/15 bg-white px-4 py-2 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#ED8053]"
          >
            <CreditCard className="h-3.5 w-3.5 text-[#ED8053]" />
            <span>Preview Checkout</span>
          </Link>
          <Link
            href="/plans"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#668D2D]"
          >
            <span>View All Packages</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <PendingUpiVerifications />
    </div>
  );
}
