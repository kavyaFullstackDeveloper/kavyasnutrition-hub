'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  UtensilsCrossed,
  Flame,
  TrendingUp,
  Video,
  PhoneCall,
  Lock,
  CalendarCheck,
  CheckCircle2,
  ArrowRight,
  Clock,
  Globe,
  ShieldCheck,
  HeartPulse,
  Baby,
  Dumbbell,
  BookOpen,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type Currency = 'INR' | 'USD' | 'EUR' | 'GBP';

interface PackageItem {
  id: string;
  title: string;
  subtitle: string;
  durationWeeks: number;
  badge: string;
  prices: Record<Currency, string>;
  features: string[];
  accent: string;
}

const CURRENCY_LABELS: { code: Currency; symbol: string; label: string }[] = [
  { code: 'INR', symbol: '₹', label: 'India (INR)' },
  { code: 'USD', symbol: '$', label: 'USD' },
  { code: 'EUR', symbol: '€', label: 'EUR' },
  { code: 'GBP', symbol: '£', label: 'GBP' },
];

const TRANSFORMATION_PACKAGES: PackageItem[] = [
  {
    id: 'diabetes-remission',
    title: 'Diabetes & Metabolic Remission',
    subtitle: 'Reverse insulin resistance & lower HbA1c naturally with South Indian home meals.',
    durationWeeks: 12,
    badge: 'Most Popular',
    prices: { INR: '₹14,999', USD: '$199', EUR: '€185', GBP: '£159' },
    features: [
      '40:30:30 Macro Split + 30g/day Fiber Protocol',
      'Food Sequencing & 10-Min Post-Meal Walk Guide',
      'Weekly Review Calls (Active Paid Clients)',
      'Direct Coach Alerts on Every Meal Plate Photo',
    ],
    accent: 'bg-[#1B3B2B]',
  },
  {
    id: 'pcod-fertility',
    title: 'PCOD, Thyroid & Fertility Reset',
    subtitle: 'Hormone-balancing clinical nutrition with Seed Cycling & anti-inflammatory staples.',
    durationWeeks: 12,
    badge: 'Women’s Health',
    prices: { INR: '₹13,999', USD: '$189', EUR: '€175', GBP: '£149' },
    features: [
      'Phase-Based Seed Cycling Protocol',
      'PCOD Hormone Lab Panel Interpretation',
      'Cycle-Synced Home / Gym Workouts',
      'Unlimited WhatsApp & App Meal Feedback',
    ],
    accent: 'bg-[#668D2D]',
  },
  {
    id: 'postpartum-lactation',
    title: 'Postpartum & Lactating Mothers',
    subtitle: 'Safe (TDEE + 300) − 350 kcal recovery supporting milk supply & core healing.',
    durationWeeks: 10,
    badge: 'Maternal Care',
    prices: { INR: '₹12,499', USD: '$169', EUR: '€159', GBP: '£135' },
    features: [
      'Lactation-Safe Caloric & Micronutrient Plan',
      '2-Finger Diastasis Recti Check & Pelvic Rehab',
      'Iron, Calcium & Vitamin D Recovery Focus',
      'Qualified Nutritionists & Doctors Panel Support',
    ],
    accent: 'bg-[#ED8053]',
  },
];

const TIME_SLOTS = [
  '10:00 AM IST',
  '11:30 AM IST',
  '04:00 PM IST',
  '06:30 PM IST',
  '08:00 PM IST',
];

export default function HomePage() {
  const [currency, setCurrency] = useState<Currency>('INR');

  // Consultation booking state (Review Call is strictly locked for paid clients)
  const [consultMode, setConsultMode] = useState<'video' | 'audio'>('video');
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0]);
  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingTopic, setBookingTopic] = useState('Diabetes / HbA1c Remission');
  const [bookingDate, setBookingDate] = useState('2026-12-30');
  const [bookingStatus, setBookingStatus] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  const handleBookConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBooking(true);
    setBookingStatus(null);

    try {
      const supabase = createClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          await supabase.from('consultations').insert({
            client_id: user.id,
            mode: consultMode,
            scheduled_at: new Date(`${bookingDate}T10:00:00Z`).toISOString(),
            topic: bookingTopic,
            notes: `Preferred slot: ${selectedSlot} | Contact: ${bookingPhone || bookingName}`,
            status: 'pending',
          });
        }
      }

      setBookingStatus(
        `Request confirmed! Your ${consultMode.toUpperCase()} Consultation for ${bookingDate} at ${selectedSlot} has been submitted.`
      );
      setBookingName('');
      setBookingPhone('');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      {/* 1. LUXURY HERO DASHBOARD BANNER */}
      <section className="relative overflow-hidden rounded-[2rem] bg-[#1B3B2B] p-6 text-white shadow-xl sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#ED8053]">
              <Sparkles className="h-3.5 w-3.5" />
              Clinical Nutrition &amp; Metabolic Wellness
            </span>

            <h1 className="font-editorial text-3xl font-bold leading-tight sm:text-5xl">
              Precision Nutrition Rooted in{' '}
              <span className="text-[#ED8053]">South Indian</span> Kitchens.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              Led by <strong className="text-white">Kavyasnutrition</strong> — supported by
              our Qualified Nutritionists &amp; Doctors Panel. Reverse diabetes, balance
              PCOD &amp; thyroid, and recover safely postpartum with strict 40:30:30 macros
              and 30g/day fiber.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/tracker"
                className="inline-flex items-center gap-2 rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#D96A3D]"
              >
                <UtensilsCrossed className="h-4 w-4" />
                <span>Log Meal Plate</span>
              </Link>
              <Link
                href="/plans#pre-consultation"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                <span>Request 2-Min Pre-Consultation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Live Daily Snapshot Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
                    Daily Protocol Target
                  </p>
                  <p className="font-editorial text-2xl font-bold">1,450 kcal</p>
                </div>
                <span className="rounded-full bg-[#668D2D] px-3 py-1 text-xs font-semibold text-white">
                  40 : 30 : 30
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: 'Carbs', val: '145g', sub: '40%' },
                  { label: 'Protein', val: '109g', sub: '30%' },
                  { label: 'Fat', val: '48g', sub: '30%' },
                  { label: 'Fiber', val: '30g', sub: 'Daily' },
                ].map((m) => (
                  <div key={m.label} className="rounded-2xl bg-white/10 p-2.5">
                    <p className="text-[10px] text-white/70">{m.label}</p>
                    <p className="mt-0.5 text-sm font-bold text-white">{m.val}</p>
                    <p className="text-[10px] font-medium text-[#ED8053]">{m.sub}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-white/80">
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-[#ED8053]" />
                  10-min post-meal walk active
                </span>
                <span className="inline-flex items-center gap-1 text-[#A7D36B]">
                  <TrendingUp className="h-3.5 w-3.5" /> On Track
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK ACTION TILES */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[
          {
            href: '/tracker',
            title: 'Meal Plate Tracker',
            desc: 'Paid subscriber tool',
            icon: UtensilsCrossed,
            color: 'text-[#ED8053] bg-[#ED8053]/10',
          },
          {
            href: '/profile',
            title: 'Lab Report Vault',
            desc: 'HbA1c, Thyroid & PCOD',
            icon: HeartPulse,
            color: 'text-[#668D2D] bg-[#668D2D]/10',
          },
          {
            href: '/learn',
            title: 'Clinical Learn Hub',
            desc: 'Guides & YouTube videos',
            icon: BookOpen,
            color: 'text-[#1B3B2B] bg-[#1B3B2B]/10',
          },
          {
            href: '/plans#pre-consultation',
            title: 'Pre-Consultation',
            desc: 'Free 2-min intro call',
            icon: Video,
            color: 'text-[#ED8053] bg-[#ED8053]/10',
          },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.title}
              href={tile.href}
              className="wellness-card group flex flex-col gap-3 p-4 transition hover:-translate-y-0.5 hover:border-[#ED8053]/40 sm:p-5"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tile.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-editorial text-sm font-bold text-[#1B3B2B] sm:text-base">
                  {tile.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#1B3B2B]/65">{tile.desc}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* 3. TRANSFORMATION PACKAGES SHOWCASE (Dual-Currency) */}
      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#668D2D]">
              <Globe className="h-3.5 w-3.5" />
              Global Transformation Programs
            </span>
            <h2 className="mt-1 font-editorial text-2xl font-bold text-[#1B3B2B] sm:text-3xl">
              Clinical Transformation Packages
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/plans"
              className="text-xs font-bold text-[#ED8053] hover:underline"
            >
              View All 8 Clinical Packages →
            </Link>
            {/* Currency Switcher */}
            <div className="inline-flex rounded-full border border-[#1B3B2B]/10 bg-white p-1 shadow-sm">
              {CURRENCY_LABELS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    currency === c.code
                      ? 'bg-[#1B3B2B] text-white'
                      : 'text-[#1B3B2B]/70 hover:text-[#1B3B2B]'
                  }`}
                >
                  {c.symbol} {c.code}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TRANSFORMATION_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className="wellness-card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className={`relative h-36 ${pkg.accent} p-5 text-white flex flex-col justify-between`}>
                <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold backdrop-blur-sm">
                  {pkg.badge}
                </span>
                <div>
                  <p className="text-xs font-medium text-white/80">
                    {pkg.durationWeeks} Weeks · 1-on-1 Coaching
                  </p>
                  <h3 className="font-editorial text-xl font-bold leading-snug">
                    {pkg.title}
                  </h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5 space-y-4">
                <p className="text-xs leading-relaxed text-[#1B3B2B]/75">{pkg.subtitle}</p>

                <div className="flex items-baseline gap-1.5">
                  <span className="font-editorial text-3xl font-bold text-[#1B3B2B]">
                    {pkg.prices[currency]}
                  </span>
                  <span className="text-xs text-[#1B3B2B]/60">/ {pkg.durationWeeks} weeks</span>
                </div>

                <ul className="flex-1 space-y-2 text-xs text-[#1B3B2B]/80">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#668D2D]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/plans#pre-consultation"
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ED8053]"
                >
                  <span>Enroll / Book Intro Call</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. VIDEO / AUDIO CONSULTATION BOOKING */}
      <section id="consultations" className="scroll-mt-24 wellness-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Info Panel */}
          <div className="bg-[#FAF8F5] p-6 sm:p-8 lg:col-span-5 space-y-5 border-b lg:border-b-0 lg:border-r border-[#1B3B2B]/10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ED8053]/15 px-3 py-1 text-xs font-semibold text-[#D96A3D]">
              <CalendarCheck className="h-3.5 w-3.5" />
              Direct Clinical Access
            </span>
            <h2 className="font-editorial text-2xl font-bold text-[#1B3B2B] sm:text-3xl">
              Book a Consultation
            </h2>
            <p className="text-sm leading-relaxed text-[#1B3B2B]/75">
              Connect with our Kavyasnutrition hub for personalized lab report analysis and
              custom macro calibration. Weekly Review Calls unlock once you enroll in a
              clinical package.
            </p>

            <div className="space-y-3 pt-2 text-xs text-[#1B3B2B]/80">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-[#668D2D]" />
                <span>Led by Kavyasnutrition — Qualified Nutritionists &amp; Doctors Panel</span>
              </div>
              <div className="flex items-center gap-3">
                <Baby className="h-4 w-4 text-[#ED8053]" />
                <span>Specialized Maternal, Postpartum &amp; PCOD Guidance</span>
              </div>
              <div className="flex items-center gap-3">
                <Dumbbell className="h-4 w-4 text-[#1B3B2B]" />
                <span>BMI-Matched Home &amp; Gym Fitness Protocols</span>
              </div>
            </div>
          </div>

          {/* Right Booking Form */}
          <form onSubmit={handleBookConsultation} className="p-6 sm:p-8 lg:col-span-7 space-y-5">
            {/* Mode Selector (Review Call Locked for Non-Paid Visitors) */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setConsultMode('video')}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border p-3 text-xs font-semibold transition ${
                  consultMode === 'video'
                    ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                    : 'border-[#1B3B2B]/15 bg-[#FAF8F5] text-[#1B3B2B]/75 hover:border-[#668D2D]'
                }`}
              >
                <Video className="h-4 w-4" />
                <span>Video Call</span>
              </button>

              <button
                type="button"
                onClick={() => setConsultMode('audio')}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border p-3 text-xs font-semibold transition ${
                  consultMode === 'audio'
                    ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                    : 'border-[#1B3B2B]/15 bg-[#FAF8F5] text-[#1B3B2B]/75 hover:border-[#668D2D]'
                }`}
              >
                <PhoneCall className="h-4 w-4" />
                <span>Audio Call</span>
              </button>

              <Link
                href="/plans"
                title="Unlocks after purchasing a clinical package"
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-[#1B3B2B]/20 bg-[#FAF8F5] p-3 text-[11px] font-semibold text-[#1B3B2B]/45 hover:border-[#ED8053]"
              >
                <Lock className="h-4 w-4 text-[#ED8053]" />
                <span>Review Call (Paid)</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={bookingName}
                  onChange={(e) => setBookingName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  WhatsApp Number
                </label>
                <input
                  required
                  type="tel"
                  value={bookingPhone}
                  onChange={(e) => setBookingPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  Primary Concern
                </label>
                <select
                  value={bookingTopic}
                  onChange={(e) => setBookingTopic(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                >
                  <option>Diabetes / HbA1c Remission</option>
                  <option>PCOD / Fertility Balance</option>
                  <option>Fat Loss &amp; Metabolic Reset</option>
                  <option>Postpartum / Lactation Recovery</option>
                  <option>Super Gut &amp; Digestion</option>
                  <option>2-Min Pre-Consultation Enquiry</option>
                </select>
              </div>
            </div>

            {/* Time Slots */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                <Clock className="h-3.5 w-3.5 text-[#668D2D]" /> Select Preferred Slot
              </label>
              <div className="flex flex-wrap gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedSlot === slot
                        ? 'bg-[#ED8053] text-white'
                        : 'border border-[#1B3B2B]/15 bg-[#FAF8F5] text-[#1B3B2B]/75 hover:border-[#ED8053]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {bookingStatus && (
              <div className="flex items-center gap-2 rounded-2xl border border-[#668D2D]/30 bg-[#668D2D]/10 px-4 py-3 text-xs font-semibold text-[#1B3B2B]">
                <CheckCircle2 className="h-4 w-4 text-[#668D2D]" />
                <span>{bookingStatus}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isBooking}
              className="w-full rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#27533D] disabled:opacity-60"
            >
              {isBooking ? 'Confirming Slot…' : 'Confirm Consultation Request'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
