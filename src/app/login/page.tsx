'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setError('Supabase is not configured. Check NEXT_PUBLIC_SUPABASE_URL & ANON_KEY.');
        return;
      }

      const { error: authErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/profile`,
          queryParams:
            mode === 'signup'
              ? { prompt: 'select_account' }
              : undefined,
        },
      });

      if (authErr) {
        setError(authErr.message);
      } else {
        setMessage(
          mode === 'signup'
            ? 'Redirecting to create your verified Google account…'
            : 'Redirecting to verified Google Sign-In…'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="wellness-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-[11px] font-semibold text-[#668D2D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Access Only
          </span>
          <h1 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
            {mode === 'signin' ? 'Welcome Back' : 'Create Your Account'}
          </h1>
          <p className="text-xs text-[#1B3B2B]/65">
            {mode === 'signin'
              ? 'Sign in with your verified Google account to sync Tracker, Fitness Adda, Profile & Admin.'
              : 'Join Kavyasnutrition Hub in one click using your verified Gmail account.'}
          </p>
        </div>

        {/* Sign In / Sign Up Toggle */}
        <div className="grid grid-cols-2 rounded-full border border-[#1B3B2B]/10 bg-[#FAF8F5] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setMessage(null);
            }}
            className={`rounded-full py-2 text-xs font-semibold transition ${
              mode === 'signin'
                ? 'bg-[#1B3B2B] text-white shadow-sm'
                : 'text-[#1B3B2B]/70 hover:text-[#1B3B2B]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
              setMessage(null);
            }}
            className={`rounded-full py-2 text-xs font-semibold transition ${
              mode === 'signup'
                ? 'bg-[#1B3B2B] text-white shadow-sm'
                : 'text-[#1B3B2B]/70 hover:text-[#1B3B2B]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Verified Google Sign In / Sign Up */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleAuth}
          className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#1B3B2B]/20 bg-white px-5 py-3 text-sm font-semibold text-[#1B3B2B] shadow-sm transition hover:bg-[#FAF8F5] disabled:opacity-60"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            alt="Google"
            className="h-4 w-4"
          />
          <span>
            {loading
              ? 'Connecting…'
              : mode === 'signin'
              ? 'Sign In with Google'
              : 'Sign Up with Google'}
          </span>
        </button>

        {error && <p className="text-center text-xs font-semibold text-red-600">{error}</p>}
        {message && (
          <div className="flex items-center justify-center gap-2 rounded-xl bg-[#668D2D]/10 px-3 py-2 text-xs font-semibold text-[#1B3B2B]">
            <CheckCircle2 className="h-4 w-4 text-[#668D2D]" />
            <span>{message}</span>
          </div>
        )}

        <p className="text-center text-[11px] text-[#1B3B2B]/60">
          Ready to explore?{' '}
          <Link href="/plans" className="font-bold text-[#1B3B2B] hover:underline">
            View Clinical Plans
          </Link>
        </p>
      </div>
    </div>
  );
}
