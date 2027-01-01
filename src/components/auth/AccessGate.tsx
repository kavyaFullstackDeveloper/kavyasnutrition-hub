
'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, LogIn, ShieldAlert, Loader2 } from 'lucide-react';
import { useAccess } from '@/context/AccessContext';

type RequiredLevel = 'signed_in' | 'paid' | 'coach' | 'admin';

export default function AccessGate({
  require,
  featureName = 'this feature',
  children,
}: {
  require: RequiredLevel;
  featureName?: string;
  children: React.ReactNode;
}) {
  const { loading, isSignedIn, canAccessPaid, canAccessCoach, canAccessAdmin } = useAccess();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FAF8F5] text-[#1B3B2B]">
        <Loader2 className="h-6 w-6 animate-spin text-[#668D2D]" />
      </div>
    );
  }

  // 1. Not signed in
  if (!isSignedIn) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1B3B2B]/10 text-[#1B3B2B]">
          <LogIn className="h-6 w-6" />
        </div>
        <h2 className="mt-5 font-editorial text-2xl font-bold text-[#1B3B2B]">
          Sign in to unlock {featureName}
        </h2>
        <p className="mt-2 text-sm text-[#1B3B2B]/70">
          Create your free account or sign in to save your meals, water intake, and progress.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#ED8053]"
        >
          <LogIn className="h-4 w-4" />
          Sign In / Create Free Account
        </Link>
      </div>
    );
  }

  // 2. Requires Paid / Onboarded Package
  if (require === 'paid' && !canAccessPaid) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ED8053]/15 text-[#ED8053]">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-5 font-editorial text-2xl font-bold text-[#1B3B2B]">
          Members-Only Feature
        </h2>
        <p className="mt-2 text-sm text-[#1B3B2B]/70">
          {featureName} is exclusively available for enrolled Kavyasnutrition Hub clients.
        </p>
        <Link
          href="/plans"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1B3B2B]"
        >
          View Coaching Plans
        </Link>
      </div>
    );
  }

  // 3. Requires Coach or Admin
  if ((require === 'coach' && !canAccessCoach) || (require === 'admin' && !canAccessAdmin)) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="mt-5 font-editorial text-2xl font-bold text-[#1B3B2B]">
          Restricted Workspace
        </h2>
        <p className="mt-2 text-sm text-[#1B3B2B]/70">
          You don&apos;t have permission to access {featureName}.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-full bg-[#1B3B2B] px-6 py-2.5 text-sm font-semibold text-[#FAF8F5]"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
