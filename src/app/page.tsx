import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Utensils,
  Dumbbell,
  CheckCircle2,
  Droplets,
  MessageCircle,
} from 'lucide-react';
import ExpertsShowcase from '@/components/ExpertsShowcase';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#1B3B2B]">
      {/* 1. Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 md:pt-20">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-[#668D2D]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-[#1B3B2B]">
              Clinical Nutrition • South Indian Foods
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Balance Blood Sugar &amp; Metabolism —{' '}
              <span className="text-[#ED8053]">Without Cutting Carbs</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#1B3B2B]/80">
              Evidence-based coaching for Diabetes, PCOD, Fertility, and sustainable fat loss using
              everyday home-cooked staples, 1-2-3 food sequencing, and exact raw gram portions.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/plans"
                className="inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#1B3B2B]/90"
              >
                Book 1-on-1 Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/learn"
                className="inline-flex items-center gap-2 rounded-full border border-[#1B3B2B]/25 bg-white px-6 py-3 text-sm font-semibold text-[#1B3B2B] transition hover:border-[#1B3B2B]"
              >
                Explore Free Hub
              </Link>
            </div>
          </div>

          {/* Right Visual Card */}
          <div className="rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#668D2D]">
              The Signature Method
            </p>
            <h2 className="mt-2 text-xl font-bold text-[#1B3B2B]">
              1-2-3 Plate Sequencing &amp; Balanced Macros
            </h2>
            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3 rounded-2xl bg-[#FAF8F5] p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#668D2D] text-xs font-bold text-white">
                  1
                </span>
                <div>
                  <p className="text-sm font-semibold">Non-Starchy Fiber First</p>
                  <p className="text-xs text-[#1B3B2B]/70">
                    Blunts post-meal glucose spikes naturally.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-[#FAF8F5] p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1B3B2B] text-xs font-bold text-white">
                  2
                </span>
                <div>
                  <p className="text-sm font-semibold">Quality Protein Second</p>
                  <p className="text-xs text-[#1B3B2B]/70">
                    Curd, eggs, dal, paneer, fish, or green gram for satiety.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-[#FAF8F5] p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ED8053] text-xs font-bold text-white">
                  3
                </span>
                <div>
                  <p className="text-sm font-semibold">Measured Carbs Last</p>
                  <p className="text-xs text-[#1B3B2B]/70">
                    40% carbs • 30% protein • 30% fats • 30g daily fiber.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform-Neutral Trust Strip */}
      <section className="border-y border-[#1B3B2B]/10 bg-[#1B3B2B] py-5 text-[#FAF8F5]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 text-xs font-medium tracking-wide sm:text-sm">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#ED8053]" />
            Evidence-Based Clinical Nutrition
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#ED8053]" />
            Certified Nutritionists &amp; Coaches
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#ED8053]" />
            280+ Active Challenge Members
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#ED8053]" />
            Zero Extreme Carb Cuts
          </span>
        </div>
      </section>

      {/* 3. Multi-Nutritionist Floating Showcase */}
      <ExpertsShowcase />

      {/* 4. Explore the Hub (3 Pillars) */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold sm:text-3xl">Everything You Need in One Hub</h2>
          <p className="mt-2 text-sm text-[#1B3B2B]/75">
            Free clinical basics for everyone, plus deep-dive protocols and custom plans for
            enrolled clients.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Link
            href="/learn"
            className="group rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 transition hover:border-[#1B3B2B]/30 hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B3B2B]/10 text-[#1B3B2B]">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-lg font-bold group-hover:text-[#ED8053]">
              Health &amp; Nutrition Guides
            </h3>
            <p className="mt-2 text-sm text-[#1B3B2B]/75">
              Science-backed articles and downloadable PDFs on diabetes, PCOD, insulin resistance,
              and longevity.
            </p>
          </Link>

          <Link
            href="/recipes"
            className="group rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 transition hover:border-[#668D2D]/40 hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#668D2D]/15 text-[#668D2D]">
              <Utensils className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-lg font-bold group-hover:text-[#ED8053]">Healthy Recipes</h3>
            <p className="mt-2 text-sm text-[#1B3B2B]/75">
              Image &amp; text recipes with raw uncooked gram weights, protein/fiber macros, and
              sequencing tips.
            </p>
          </Link>

          <Link
            href="/fitness"
            className="group rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 transition hover:border-[#ED8053]/40 hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ED8053]/15 text-[#ED8053]">
              <Dumbbell className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-lg font-bold group-hover:text-[#ED8053]">Fitness Studio</h3>
            <p className="mt-2 text-sm text-[#1B3B2B]/75">
              Looping micro-video exercise demos with clear sets, reps, and rest timers — zero
              language barrier.
            </p>
          </Link>
        </div>
      </section>

      {/* 5. Daily Tracker Highlight + CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#1B3B2B] p-8 text-[#FAF8F5] md:flex-row md:items-center md:p-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ED8053]">
              <Droplets className="h-4 w-4" />
              Free Daily Tool
            </div>
            <h2 className="mt-2 text-2xl font-bold">Start Tracking Your Water &amp; Plate Today</h2>
            <p className="mt-2 text-sm text-[#FAF8F5]/80">
              Build consistency before your consultation. Need direct help choosing a program? Reach
              out on WhatsApp anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/tracker"
              className="rounded-full bg-[#ED8053] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ED8053]/90"
            >
              Open Tracker
            </Link>
            <a
              href="https://wa.me/919553591993?text=Hi%20Kavya%2C%20I%20would%20like%20to%20know%20more%20about%20Kavyasnutrition%20Hub."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#FAF8F5]/30 px-5 py-3 text-sm font-semibold text-[#FAF8F5] transition hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
