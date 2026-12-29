
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isSuperAdmin, isNutritionist } from '@/lib/auth/roles';

interface RoleGuardProps {
  requiredAccess: 'super_admin' | 'nutritionist';
  children: React.ReactNode;
}

export default function RoleGuard({ requiredAccess, children }: RoleGuardProps) {
  const [status, setStatus] = useState<'loading' | 'authorized' | 'unauthorized'>('loading');

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      const supabase = createClient();
      if (!supabase) {
        if (active) setStatus('unauthorized');
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (active) setStatus('unauthorized');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      const role = profile?.role ?? null;
      const email = user.email ?? null;

      const allowed =
        requiredAccess === 'super_admin'
          ? isSuperAdmin(email, role)
          : isNutritionist(role, email);

      if (active) {
        setStatus(allowed ? 'authorized' : 'unauthorized');
      }
    }

    verifyAccess();
    return () => {
      active = false;
    };
  }, [requiredAccess]);

  if (status === 'loading') {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <Lock className="h-8 w-8 animate-pulse text-[#668D2D]" />
        <p className="mt-3 text-sm font-medium text-[#1B3B2B]/70">
          Verifying clinical access permissions…
        </p>
      </div>
    );
  }

  if (status === 'unauthorized') {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <div className="wellness-card p-8 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ED8053]/15 text-[#ED8053]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
            Restricted Clinical Area
          </h1>
          <p className="text-xs leading-relaxed text-[#1B3B2B]/70">
            {requiredAccess === 'super_admin'
              ? 'The Owner Admin Vault is restricted strictly to authorized Super Admins (Kavya Yadla & Dr. Kishore).'
              : 'The Nutritionist Panel is restricted to verified Lead, Junior, and Partner Nutritionists.'}
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/profile"
              className="rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#27533D]"
            >
              Sign In With Authorized Account
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#1B3B2B]/15 px-5 py-2 text-xs font-semibold text-[#1B3B2B] hover:bg-[#FAF8F5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
