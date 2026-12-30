'use client';

import React from 'react';
import Link from 'next/link';
import {
  Stethoscope,
  Leaf,
  Hospital,
  Users,
  Sparkles,
  ArrowRight,
  Phone,
  Mail,
} from 'lucide-react';
import {
  KAVYA_SOCIALS,
  SURGICONNECT_SOCIALS,
  VIKRAM_HOSPITALS_SOCIALS,
  SocialIconStrip,
} from '@/components/layout/SocialLinks';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="rounded-[2rem] bg-[#1B3B2B] p-8 text-white shadow-xl sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#ED8053]">
          <Sparkles className="h-3.5 w-3.5" />
          Our Clinical Ecosystem
        </span>
        <h1 className="mt-3 font-editorial text-3xl font-bold leading-tight sm:text-5xl">
          <span className="text-[#ED8053]">Kavyasnutrition</span> — Clinical Nutrition
          Backed by a Doctors Panel.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
          Kavyasnutrition is a hub of qualified clinical nutritionists and metabolic
          health coaches delivering sustainable, home-cooked wellness—supported by a
          multidisciplinary panel of doctors from{' '}
          <strong className="text-white">SurgiConnect</strong> and{' '}
          <strong className="text-white">Vikram Hospitals</strong>.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/plans"
            className="inline-flex items-center gap-2 rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#D96A3D]"
          >
            <span>Explore Clinical Packages</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="https://wa.me/919553591993"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <Phone className="h-4 w-4" />
            <span>WhatsApp +91 95535 91993</span>
          </a>
        </div>
      </section>

      {/* Strategic Medical Partners */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#668D2D]">
            Collaborations &amp; Medical Partners
          </span>
          <h2 className="mt-1 font-editorial text-2xl font-bold text-[#1B3B2B] sm:text-3xl">
            Qualified Nutritionists &amp; Doctors Panel
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Kavyasnutrition */}
          <div className="wellness-card p-6 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#668D2D]/15 text-[#668D2D]">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-editorial text-xl font-bold text-[#1B3B2B]">
              Kavyasnutrition Hub
            </h3>
            <p className="text-xs leading-relaxed text-[#1B3B2B]/75">
              Our team of qualified nutritionists &amp; metabolic coaches specializing in
              Diabetes Remission, PCOD/Fertility, Fat Loss, Postpartum Recovery, and Super
              Gut protocols using 40:30:30 macros &amp; 30g/day fiber.
            </p>
            <div className="pt-2">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
                Follow @kavyasnutrition
              </p>
              <SocialIconStrip items={KAVYA_SOCIALS} variant="light" />
            </div>
          </div>

          {/* SurgiConnect */}
          <div className="wellness-card p-6 space-y-4 border-[#ED8053]/30">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ED8053]/15 text-[#ED8053]">
              <Stethoscope className="h-6 w-6" />
            </div>
            <h3 className="font-editorial text-xl font-bold text-[#1B3B2B]">
              SurgiConnect
            </h3>
            <p className="text-xs leading-relaxed text-[#1B3B2B]/75">
              Our strategic specialist medical partner network connecting clients with
              qualified doctors for lab interpretation, comorbidity review, and integrated
              clinical care.
            </p>
            <div className="pt-2">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
                Connect with SurgiConnect
              </p>
              <SocialIconStrip items={SURGICONNECT_SOCIALS} variant="light" />
            </div>
          </div>

          {/* Vikram Hospitals */}
          <div className="wellness-card p-6 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B3B2B]/10 text-[#1B3B2B]">
              <Hospital className="h-6 w-6" />
            </div>
            <h3 className="font-editorial text-xl font-bold text-[#1B3B2B]">
              Vikram Hospitals
            </h3>
            <p className="text-xs leading-relaxed text-[#1B3B2B]/75">
              Multi-speciality clinical collaboration supporting diagnostic lab panels,
              physician-backed metabolic monitoring, and community health awareness
              programs.
            </p>
            <div className="pt-2 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
                Connect with Vikram Hospitals
              </p>
              <SocialIconStrip items={VIKRAM_HOSPITALS_SOCIALS} variant="light" />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Strip */}
      <section className="wellness-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-editorial text-xl font-bold text-[#1B3B2B]">
            Reach Our Clinical Desk
          </h3>
          <p className="text-xs text-[#1B3B2B]/70">
            Available for Indian &amp; international clients across IST, EST, and PST.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-semibold">
          <a
            href="tel:+919553591993"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] px-4 py-2 text-[#1B3B2B] border border-[#1B3B2B]/15 hover:border-[#668D2D]"
          >
            <Phone className="h-3.5 w-3.5 text-[#668D2D]" />
            +91 95535 91993
          </a>
          <a
            href="mailto:kavyasnutrition@gmail.com"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] px-4 py-2 text-[#1B3B2B] border border-[#1B3B2B]/15 hover:border-[#ED8053]"
          >
            <Mail className="h-3.5 w-3.5 text-[#ED8053]" />
            kavyasnutrition@gmail.com
          </a>
        </div>
      </section>
    </div>
  );
}
