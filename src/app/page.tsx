'use client';

import React from 'react';
import Link from 'next/link';
import PackagesGate from '@/components/PackagesGate';
import ConsultationBlock from '@/components/ConsultationBlock';
import {
  Sparkles,
  UtensilsCrossed,
  Flame,
  TrendingUp,
  Video,
  ArrowRight,
  HeartPulse,
  BookOpen,
} from 'lucide-react';

export default function HomePage() {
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
              <a
                href="#consultations"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                <span>Book a Consultation</span>
                <ArrowRight className="h-4 w-4" />
              </a>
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
            href: '#consultations',
            title: 'Clinical Consultation',
            desc: 'Global 1-on-1 call',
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

      {/* 3. ROLE-GATED PACKAGES (Coach/Admin only; Clients see "Suggested by Coach") */}
      <PackagesGate />

      {/* 4. GLOBAL 1-ON-1 CONSULTATION BOOKING (INR / USD / EUR / GBP) */}
      <ConsultationBlock />
    </div>
  );
}
