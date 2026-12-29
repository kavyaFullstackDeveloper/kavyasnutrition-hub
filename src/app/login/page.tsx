'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Phone, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setError(null);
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
          redirectTo: `${window.location.origin}/profile`,
        },
      });
      if (authErr) setError(authErr.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      setError('Enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(code);
    setOtpSent(true);
    setMessage(`Demo 4-digit OTP: ${code} (Replace with SMS provider in production)`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpInput.trim() !== generatedOtp) {
      setError('Incorrect 4-digit OTP. Please try again.');
      return;
    }

    const cleaned = phone.replace(/\D/g, '');
    localStorage.setItem('kh_user_phone', cleaned);
    if (!localStorage.getItem('kh_user_name')) {
      localStorage.setItem('kh_user_name', cleaned.endsWith('9553591993') ? 'Kavya Yadla' : 'Member');
    }

    if (cleaned.endsWith('9553591993')) {
      localStorage.setItem('kh_subscription_tier', 'admin');
      setMessage('Welcome Admin! Redirecting to Admin Panel…');
      setTimeout(() => router.push('/admin'), 700);
    } else {
      setMessage('Verified! Redirecting to complete your mandatory profile…');
      setTimeout(() => router.push('/profile'), 700);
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
            Sign In / Create Account
          </h1>
          <p className="text-xs text-[#1B3B2B]/65">
            Sign in with verified Google Gmail or 4-digit Phone OTP. Both Gmail &amp; Phone
            are required to complete your clinical profile.
          </p>
        </div>

        {/* Verified Google Sign In */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#1B3B2B]/20 bg-white px-5 py-3 text-sm font-semibold text-[#1B3B2B] shadow-sm transition hover:bg-[#FAF8F5] disabled:opacity-60"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            alt="Google"
            className="h-4 w-4"
          />
          <span>{loading ? 'Connecting…' : 'Continue with Google'}</span>
        </button>

        <div className="flex items-center gap-3 text-[11px] text-[#1B3B2B]/45">
          <div className="h-px flex-1 bg-[#1B3B2B]/10" />
          <span>OR PHONE OTP</span>
          <div className="h-px flex-1 bg-[#1B3B2B]/10" />
        </div>

        {/* 4-Digit Phone OTP */}
        {!otpSent ? (
          <form onSubmit={handleSendOtp} className="space-y-3">
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B3B2B]/40" />
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 95535 91993"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#ED8053]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#27533D]"
            >
              <span>Send 4-Digit OTP</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-3">
            <input
              required
              type="text"
              maxLength={4}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="Enter 4-digit OTP"
              className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-4 py-2.5 text-center text-lg font-bold tracking-[0.5em] outline-none focus:border-[#ED8053]"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#D96A3D]"
            >
              <span>Verify &amp; Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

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
