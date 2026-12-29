'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, ShieldCheck, ArrowRight, Ticket, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const DEFAULT_ADMIN_EMAILS = ['kavya.why@gmail.com', 'kavyasnutrition@gmail.com'];
const DEFAULT_ADMIN_PHONES = ['9553591993', '+919553591993'];

interface SubscriptionGateProps {
  featureName?: string;
  children: React.ReactNode;
}

export default function SubscriptionGate({
  featureName = 'Premium Clinical Feature',
  children,
}: SubscriptionGateProps) {
  const [checking, setChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  // 1-Time VIP Code Redemption State
  const [vipInput, setVipInput] = useState('');
  const [vipError, setVipError] = useState<string | null>(null);
  const [vipSuccess, setVipSuccess] = useState<string | null>(null);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const tier = localStorage.getItem('kh_subscription_tier');
        if (
          tier === 'app_subscription' ||
          tier === 'clinical_package' ||
          tier === 'admin' ||
          tier === 'vip_pass'
        ) {
          setHasAccess(true);
          return;
        }

        const savedAdminsRaw = localStorage.getItem('kh_admin_roster');
        const savedAdmins: Array<{ email?: string; phone?: string }> = savedAdminsRaw
          ? JSON.parse(savedAdminsRaw)
          : [];
        const dynamicEmails = savedAdmins
          .map((a) => (a.email || '').toLowerCase())
          .filter(Boolean);
        const dynamicPhones = savedAdmins
          .map((a) => (a.phone || '').replace(/\D/g, ''))
          .filter(Boolean);

        const sessionEmail = (localStorage.getItem('kh_user_email') || '').toLowerCase();
        const sessionPhone = (localStorage.getItem('kh_user_phone') || '').replace(/\D/g, '');

        const isLocalAdmin =
          (sessionEmail &&
            [...DEFAULT_ADMIN_EMAILS, ...dynamicEmails].includes(sessionEmail)) ||
          (sessionPhone &&
            [...DEFAULT_ADMIN_PHONES.map((p) => p.replace(/\D/g, '')), ...dynamicPhones].some(
              (p) => sessionPhone.endsWith(p.slice(-10))
            ));

        if (isLocalAdmin) {
          localStorage.setItem('kh_subscription_tier', 'admin');
          setHasAccess(true);
          return;
        }

        const supabase = createClient();
        if (supabase) {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          const email = (user?.email || '').toLowerCase();
          if (email && [...DEFAULT_ADMIN_EMAILS, ...dynamicEmails].includes(email)) {
            setHasAccess(true);
            return;
          }
        }
      } finally {
        setChecking(false);
      }
    };

    checkAccess();
  }, []);

  const handleRedeemVip = (e: React.FormEvent) => {
    e.preventDefault();
    setVipError(null);
    setVipSuccess(null);

    const code = vipInput.trim().toUpperCase();
    if (!code) return;

    const raw = localStorage.getItem('kh_vip_codes');
    const list: Array<{ code: string; used: boolean; createdAt?: string; usedBy?: string }> = raw
      ? JSON.parse(raw)
      : [];

    const idx = list.findIndex((item) => item.code.toUpperCase() === code);
    if (idx === -1) {
      setVipError('Invalid VIP code. Please check with Kavyasnutrition.');
      return;
    }
    if (list[idx].used) {
      setVipError('This 1-time VIP code has already been used.');
      return;
    }

    // Mark 1-time code as used so no one else can reuse it
    list[idx].used = true;
    list[idx].usedBy =
      localStorage.getItem('kh_user_email') ||
      localStorage.getItem('kh_user_phone') ||
      'VIP Client';
    localStorage.setItem('kh_vip_codes', JSON.stringify(list));

    localStorage.setItem('kh_subscription_tier', 'vip_pass');
    setVipSuccess('VIP Pass Activated! Unlocking all premium features…');
    setTimeout(() => setHasAccess(true), 700);
  };

  if (checking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#1B3B2B]/60">
        Checking access…
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <div className="wellness-card p-8 text-center space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ED8053]/15 text-[#ED8053]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
            Unlock {featureName}
          </h1>
          <p className="text-xs leading-relaxed text-[#1B3B2B]/70">
            This clinical tool is reserved for active paid subscribers, authorized admins,
            and existing clients with a 1-time VIP Pass Code.
          </p>

          {/* 1-Time VIP Code Redemption Form */}
          <form
            onSubmit={handleRedeemVip}
            className="rounded-2xl border border-[#1B3B2B]/10 bg-[#FAF8F5] p-4 text-left space-y-2.5"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#668D2D]">
              <Ticket className="h-3.5 w-3.5" />
              Old Paid Client? Enter 1-Time VIP Code
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={vipInput}
                onChange={(e) => setVipInput(e.target.value)}
                placeholder="e.g., KN-VIP-4821"
                className="flex-1 rounded-xl border border-[#1B3B2B]/15 bg-white px-3 py-2 text-xs font-semibold uppercase outline-none focus:border-[#ED8053]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#668D2D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1B3B2B]"
              >
                Unlock
              </button>
            </div>
            {vipError && <p className="text-[11px] font-semibold text-red-600">{vipError}</p>}
            {vipSuccess && (
              <p className="flex items-center gap-1 text-[11px] font-semibold text-[#668D2D]">
                <CheckCircle2 className="h-3.5 w-3.5" /> {vipSuccess}
              </p>
            )}
          </form>

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              href="/plans"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ED8053]"
            >
              <span>View Packages</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/15 bg-white px-5 py-2.5 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#668D2D]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#668D2D]" />
              <span>Sign In (Gmail / Phone)</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
