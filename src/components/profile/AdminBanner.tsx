'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

interface AdminBannerProps {
  email?: string;
}

export default function AdminBanner({ email }: AdminBannerProps) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const check = () => {
      setIsAdmin(localStorage.getItem('kh_subscription_tier') === 'admin');
    };
    check();
    window.addEventListener('kh-auth-changed', check);
    return () => window.removeEventListener('kh-auth-changed', check);
  }, []);

  if (!isAdmin) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ED8053]/30 bg-[#ED8053]/10 px-4 py-3">
      <div className="flex items-center gap-2 text-xs font-semibold text-[#1B3B2B]">
        <ShieldCheck className="h-4 w-4 text-[#ED8053]" />
        <span>Super Admin Mode Active ({email || 'Admin'})</span>
      </div>
      <Link
        href="/admin"
        className="rounded-full bg-[#1B3B2B] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#ED8053]"
      >
        Open Admin Panel →
      </Link>
    </div>
  );
}
