'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Phone, ShieldCheck, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { generateUniqueMemberId } from '@/lib/referralEngine';

function getOrCreateDeviceId(): string {
  let id = localStorage.getItem('kh_device_id');
  if (!id) {
    id = `DEV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    localStorage.setItem('kh_device_id', id);
  }
  return id;
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isFamilyMember, setIsFamilyMember] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const identifier = mode === 'email' ? email.trim().toLowerCase() : phone.replace(/\D/g, '');
    if (!identifier) return;

    const deviceId = getOrCreateDeviceId();

    // Check if authorized Admin
    const defaultAdminEmails = ['kavya.why@gmail.com', 'kavyasnutrition@gmail.com'];
    const defaultAdminPhones = ['9553591993', '919553591993'];
    const savedAdminsRaw = localStorage.getItem('kh_admin_roster');
    const savedAdmins: Array<{ email?: string; phone?: string }> = savedAdminsRaw
      ? JSON.parse(savedAdminsRaw)
      : [];

    const isAdmin =
      (mode === 'email' &&
        (defaultAdminEmails.includes(identifier) ||
          savedAdmins.some((a) => (a.email || '').toLowerCase() === identifier))) ||
      (mode === 'phone' &&
        (defaultAdminPhones.some((p) => identifier.endsWith(p.slice(-10))) ||
          savedAdmins.some(
            (a) =>
              a.phone &&
              identifier.endsWith(a.phone.replace(/\D/g, '').slice(-10))
          )));

    // Track active devices per account (Max 2 devices: Primary + 1 Family Member/Friend)
    const sessionsRaw = localStorage.getItem('kh_account_devices');
    const sessions: Record<string, Array<{ deviceId: string; label: string; time: string }>> =
      sessionsRaw ? JSON.parse(sessionsRaw) : {};

    const accountDevices = sessions[identifier] || [];
    const alreadyRegistered = accountDevices.some((d) => d.deviceId === deviceId);

    if (!isAdmin && !alreadyRegistered && accountDevices.length >= 2) {
      setError(
        'Device limit reached! One paid account allows only 2 devices (You + 1 Family Member/Friend).'
      );
      return;
    }

    if (!alreadyRegistered) {
      accountDevices.push({
        deviceId,
        label: isFamilyMember ? 'Family / Friend Device' : 'Primary Device',
        time: new Date().toLocaleString('en-IN'),
      });
      sessions[identifier] = accountDevices;
      localStorage.setItem('kh_account_devices', JSON.stringify(sessions));
    }

    const memberId = generateUniqueMemberId(identifier, isAdmin ? 'coach' : 'client');

    localStorage.setItem('kh_user_name', name.trim() || (isAdmin ? 'Admin' : 'Member'));
    if (mode === 'email') localStorage.setItem('kh_user_email', identifier);
    if (mode === 'phone') localStorage.setItem('kh_user_phone', identifier);
    localStorage.setItem('kh_member_id', memberId);

    if (isAdmin) {
      localStorage.setItem('kh_subscription_tier', 'admin');
      setMessage(`Welcome Admin! Full access unlocked. Device: ${deviceId}`);
      setTimeout(() => router.push('/admin'), 800);
    } else {
      setMessage(`Signed in! ID: ${memberId} (${accountDevices.length}/2 devices used)`);
      setTimeout(() => router.push('/'), 800);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="wellness-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-[11px] font-semibold text-[#668D2D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Kavyasnutrition Member &amp; Admin Access
          </span>
          <h1 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
            Sign In / Sign Up
          </h1>
          <p className="text-xs text-[#1B3B2B]/65">
            Max 2 devices per paid account (You + 1 Family Member/Friend).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#FAF8F5] p-1 border border-[#1B3B2B]/10">
          <button
            type="button"
            onClick={() => setMode('email')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              mode === 'email' ? 'bg-[#1B3B2B] text-white' : 'text-[#1B3B2B]/70'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Gmail</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('phone')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              mode === 'phone' ? 'bg-[#1B3B2B] text-white' : 'text-[#1B3B2B]/70'
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Phone Number</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name (optional)"
            className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          />

          {mode === 'email' ? (
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
            />
          ) : (
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 95535 91993"
              className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
            />
          )}

          <label className="flex items-center gap-2 text-xs text-[#1B3B2B]/75 cursor-pointer">
            <input
              type="checkbox"
              checked={isFamilyMember}
              onChange={(e) => setIsFamilyMember(e.target.checked)}
              className="rounded border-[#1B3B2B]/25 text-[#668D2D] focus:ring-[#668D2D]"
            />
            <span>Logging in as the 1 allowed Family Member / Friend</span>
          </label>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="flex items-center gap-2 rounded-xl bg-[#668D2D]/10 px-3.5 py-2.5 text-xs font-semibold text-[#1B3B2B]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#668D2D]" />
              <span>{message}</span>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#D96A3D]"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-[11px] text-[#1B3B2B]/60">
          Need a package?{' '}
          <Link href="/plans" className="font-bold text-[#1B3B2B] hover:underline">
            Explore Clinical Plans
          </Link>
        </p>
      </div>
    </div>
  );
}
