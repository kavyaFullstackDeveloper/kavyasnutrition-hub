'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Globe,
  PhoneCall,
  Lock,
  ArrowRight,
  Clock,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type Currency = 'INR' | 'USD' | 'EUR' | 'GBP';

interface ClinicalPackage {
  id: string;
  title: string;
  subtitle: string;
  durationWeeks: number;
  badge: string;
  accent: string;
  prices: Record<Currency, string>;
  benefits: string[];
}

const CURRENCIES: { code: Currency; symbol: string }[] = [
  { code: 'INR', symbol: '₹' },
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
];

const EIGHT_PACKAGES: ClinicalPackage[] = [
  {
    id: 'weight-loss',
    title: 'Weight Loss',
    subtitle: 'Sustainable TDEE − 350 kcal fat loss with raw-weight South Indian meal tracking.',
    durationWeeks: 12,
    badge: 'Popular',
    accent: 'bg-[#1B3B2B]',
    prices: { INR: '₹12,999', USD: '$179', EUR: '€165', GBP: '£145' },
    benefits: [
      'Everyday Meal Tracking & Coach Alerts',
      'Weekly Review Calls (Active Clients)',
      'Emergency Call Availability',
      'Personalized Fitness / Workout Suggestions',
      'Qualified Nutritionists & Doctors Panel Support',
      'Premium Content Access',
    ],
  },
  {
    id: 'healthy-weight-gain',
    title: 'Healthy Weight Gain',
    subtitle: 'Lean muscle & energy surplus (TDEE + 400 kcal) without junk calories.',
    durationWeeks: 12,
    badge: 'Strength',
    accent: 'bg-[#668D2D]',
    prices: { INR: '₹11,999', USD: '$165', EUR: '€155', GBP: '£135' },
    benefits: [
      'Everyday Meal Tracking & Coach Alerts',
      'Weekly Review Calls (Active Clients)',
      'Emergency Call Availability',
      'Hypertrophy & Home/Gym Workout Guide',
      'Qualified Nutritionists & Doctors Panel Support',
      'Premium Content Access',
    ],
  },
  {
    id: 'diabetes-remission',
    title: 'Diabetes Remission',
    subtitle: 'Lower HbA1c & insulin resistance with 1-2-3 food sequencing & 10-min walks.',
    durationWeeks: 12,
    badge: 'Clinical Flagship',
    accent: 'bg-[#1B3B2B]',
    prices: { INR: '₹14,999', USD: '$199', EUR: '€185', GBP: '£159' },
    benefits: [
      'Everyday Meal Tracking & Glucose Tips',
      'Weekly Review Calls (Active Clients)',
      'Emergency Call Availability',
      'Personalized Fitness / Workout Suggestions',
      'SurgiConnect & Vikram Hospitals Panel Support',
      'Premium Content Access',
    ],
  },
  {
    id: 'diabetes-comorbidities',
    title: 'Diabetes + Comorbidities',
    subtitle: 'Integrated medical nutrition for Diabetes with BP, Thyroid, or Kidney care.',
    durationWeeks: 16,
    badge: 'Doctor-Backed',
    accent: 'bg-[#ED8053]',
    prices: { INR: '₹18,999', USD: '$249', EUR: '€229', GBP: '£199' },
    benefits: [
      'Everyday Meal Tracking & Lab Monitoring',
      'Weekly Review Calls (Active Clients)',
      'Priority Emergency Call Availability',
      'Safe Low-Impact Fitness Suggestions',
      'SurgiConnect & Vikram Hospitals Panel Support',
      'Premium Content Access',
    ],
  },
  {
    id: 'pcod-infertility',
    title: 'PCOD & Infertility',
    subtitle: 'Hormone-balancing clinical care with Seed Cycling & anti-inflammatory staples.',
    durationWeeks: 12,
    badge: "Women's Health",
    accent: 'bg-[#668D2D]',
    prices: { INR: '₹13,999', USD: '$189', EUR: '€175', GBP: '£149' },
    benefits: [
      'Everyday Meal Tracking & Seed Cycling',
      'Weekly Review Calls (Active Clients)',
      'Emergency Call Availability',
      'Cycle-Synced Fitness Suggestions',
      'Qualified Nutritionists & Doctors Panel Support',
      'Premium Content Access',
    ],
  },
  {
    id: 'super-gut',
    title: 'Super Gut Health',
    subtitle: 'Rebuild microbiome diversity, ease bloating & reach 30g/day fiber safely.',
    durationWeeks: 8,
    badge: 'Gut Reset',
    accent: 'bg-[#1B3B2B]',
    prices: { INR: '₹9,999', USD: '$139', EUR: '€129', GBP: '£109' },
    benefits: [
      'Everyday Meal Tracking & Gut Symptom Log',
      'Weekly Review Calls (Active Clients)',
      'Emergency Call Availability',
      'Mobility & Gentle Workout Suggestions',
      'Qualified Nutritionists & Doctors Panel Support',
      'Premium Content Access',
    ],
  },
  {
    id: 'healthy-lifestyle',
    title: 'Healthy Lifestyle Maintenance',
    subtitle: 'Long-term metabolic upkeep, family meal balance & preventive lab check-ins.',
    durationWeeks: 12,
    badge: 'Maintenance',
    accent: 'bg-[#668D2D]',
    prices: { INR: '₹10,999', USD: '$149', EUR: '€139', GBP: '£119' },
    benefits: [
      'Everyday Meal Tracking & Habit Coaching',
      'Weekly Review Calls (Active Clients)',
      'Emergency Call Availability',
      'Personalized Fitness / Workout Suggestions',
      'Qualified Nutritionists & Doctors Panel Support',
      'Premium Content Access',
    ],
  },
  {
    id: 'body-reshaping',
    title: 'Body Reshaping',
    subtitle: 'Targeted fat loss & lean muscle definition with high-protein 40:30:30 plans.',
    durationWeeks: 12,
    badge: 'Recomposition',
    accent: 'bg-[#ED8053]',
    prices: { INR: '₹14,499', USD: '$195', EUR: '€179', GBP: '£155' },
    benefits: [
      'Everyday Meal Tracking & Macro Audits',
      'Weekly Review Calls (Active Clients)',
      'Emergency Call Availability',
      'Strength & Progressive Workout Guide',
      'Qualified Nutritionists & Doctors Panel Support',
      'Premium Content Access',
    ],
  },
];

export default function PlansPage() {
  const [currency, setCurrency] = useState<Currency>('INR');

  // Pre-Consultation Lead Request Form
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadGoal, setLeadGoal] = useState('Diabetes Remission');
  const [submitting, setSubmitting] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState<string | null>(null);

  const handlePreConsultRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setLeadSuccess(null);

    try {
      const supabase = createClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('consultations').insert({
            client_id: user.id,
            mode: 'audio',
            scheduled_at: new Date().toISOString(),
            topic: `2-Min Pre-Consultation: ${leadGoal}`,
            notes: `Lead: ${leadName} | Phone: ${leadPhone} | Email: ${leadEmail}`,
            status: 'pending',
          });
        }
      }
      setLeadSuccess(
        `Thank you ${leadName}! Our Kavyasnutrition team will reach out for your free 2-min pre-consultation call shortly.`
      );
      setLeadName('');
      setLeadPhone('');
      setLeadEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
            <Globe className="h-3.5 w-3.5" />
            8 Specialized Clinical Programs
          </span>
          <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B] sm:text-4xl">
            Clinical Transformation Packages
          </h1>
          <p className="mt-1 max-w-xl text-sm text-[#1B3B2B]/70">
            Led by Kavyasnutrition — supported by our Qualified Nutritionists &amp; Doctors
            Panel (SurgiConnect &amp; Vikram Hospitals).
          </p>
        </div>

        {/* Currency Switcher */}
        <div className="inline-flex rounded-full border border-[#1B3B2B]/10 bg-white p-1 shadow-sm">
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCurrency(c.code)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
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

      {/* App-Only Subscription Highlight */}
      <div className="wellness-card flex flex-col items-start justify-between gap-4 border-[#668D2D]/30 bg-[#FAF8F5] p-5 sm:flex-row sm:items-center">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#668D2D]">
            Self-Guided Access
          </span>
          <h2 className="font-editorial text-lg font-bold text-[#1B3B2B]">
            App-Only Subscription (Meal Plate Tracker + Learn Hub)
          </h2>
          <p className="text-xs text-[#1B3B2B]/70">
            Track daily calories, 40:30:30 macros &amp; 30g/day fiber even without 1-on-1
            coaching.
          </p>
        </div>
        <Link
          href={`/checkout?package=app-subscription&currency=${currency}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#ED8053] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D96A3D]"
        >
          <CreditCard className="h-4 w-4" />
          <span>Proceed to Checkout ({currency === 'INR' ? '₹499/mo' : '$7/mo'})</span>
        </Link>
      </div>

      {/* 8 Packages Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {EIGHT_PACKAGES.map((pkg) => (
          <div
            key={pkg.id}
            className="wellness-card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className={`${pkg.accent} p-4 text-white space-y-2`}>
              <span className="inline-flex rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
                {pkg.badge}
              </span>
              <h2 className="font-editorial text-lg font-bold leading-snug">
                {pkg.title}
              </h2>
              <p className="text-[11px] text-white/80">{pkg.durationWeeks} Weeks</p>
            </div>

            <div className="flex flex-1 flex-col p-4 space-y-4">
              <p className="text-xs leading-relaxed text-[#1B3B2B]/75">{pkg.subtitle}</p>

              <div className="flex items-baseline gap-1">
                <span className="font-editorial text-2xl font-bold text-[#1B3B2B]">
                  {pkg.prices[currency]}
                </span>
                <span className="text-[11px] text-[#1B3B2B]/60">
                  / {pkg.durationWeeks} wks
                </span>
              </div>

              <ul className="flex-1 space-y-1.5 text-[11px] text-[#1B3B2B]/80">
                {pkg.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#668D2D]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={`/checkout?package=${pkg.id}&currency=${currency}`}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#ED8053]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Review Call Lock Notice */}
      <div className="wellness-card flex flex-col gap-3 border-[#ED8053]/30 bg-[#FAF8F5] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ED8053]/15 text-[#ED8053]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-editorial text-base font-bold text-[#1B3B2B]">
              Weekly Review Calls — Active Paid Clients Only
            </h3>
            <p className="text-xs text-[#1B3B2B]/70">
              Review Call scheduling unlocks automatically once you purchase a clinical
              package and convert to an active client.
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#1B3B2B]/10 px-3 py-1 text-[11px] font-semibold text-[#1B3B2B]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#668D2D]" />
          Step: Pay → Verify → Unlock
        </span>
      </div>

      {/* Free 2-Min Pre-Consultation Call Request */}
      <section
        id="pre-consultation"
        className="rounded-[2rem] bg-[#1B3B2B] p-6 text-white shadow-xl sm:p-10"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#ED8053]">
              <Clock className="h-3.5 w-3.5" />
              Free Lead Access
            </span>
            <h2 className="font-editorial text-2xl font-bold sm:text-3xl">
              Request a 2-Min Pre-Consultation Call
            </h2>
            <p className="text-sm text-white/80">
              New here? Share your details below for a quick 2-minute call with our
              Kavyasnutrition Hub team to pick the right clinical package.
            </p>
            <a
              href="https://wa.me/919553591993"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#668D2D] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ED8053]"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Instant WhatsApp: +91 95535 91993</span>
            </a>
          </div>

          <form
            onSubmit={handlePreConsultRequest}
            className="rounded-3xl bg-white p-6 text-[#1B3B2B] lg:col-span-7 space-y-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                type="text"
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="Full Name *"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
              />
              <input
                required
                type="tel"
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                placeholder="WhatsApp / Phone *"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
              />
              <input
                type="email"
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="Email (optional)"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
              />
              <select
                value={leadGoal}
                onChange={(e) => setLeadGoal(e.target.value)}
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
              >
                {EIGHT_PACKAGES.map((p) => (
                  <option key={p.id} value={p.title}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            {leadSuccess && (
              <div className="flex items-center gap-2 rounded-xl bg-[#668D2D]/10 px-3 py-2 text-xs font-semibold text-[#1B3B2B]">
                <CheckCircle2 className="h-4 w-4 text-[#668D2D]" />
                <span>{leadSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#D96A3D] disabled:opacity-60"
            >
              {submitting ? 'Submitting Request…' : 'Request a Pre-Consultation Call'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
