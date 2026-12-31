'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  calculateFinalPrice,
  fetchUsdRates,
  formatMoney,
  getDisplayAmount,
  POPULAR_CURRENCIES,
  type Plan,
  type Offer,
} from '@/lib/pricing';

const CATEGORY_LABELS: Record<string, string> = {
  all: 'All Plans',
  individual: 'Individual',
  couple: 'Couple',
  family: 'Family',
  postpartum: 'Postpartum',
};

function PlansContent() {
  const searchParams = useSearchParams();
  const refCode = searchParams.get('ref') ?? '';

  const [plans, setPlans] = useState<Plan[]>([]);
  const [offer, setOffer] = useState<Offer | null>(null);
  const [category, setCategory] = useState('all');
  const [currency, setCurrency] = useState('INR');
  const [usdRates, setUsdRates] = useState<Record<string, number>>({ USD: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsdRates().then(setUsdRates);

    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    async function loadData() {
      try {
        const [{ data: plansData }, { data: offersData }] = await Promise.all([
          supabase!
            .from('plans')
            .select('*')
            .eq('is_active', true)
            .order('sort_order', { ascending: true }),
          supabase!
            .from('offers')
            .select('*')
            .eq('is_active', true)
            .eq('is_public_festival_offer', true)
            .limit(1)
            .maybeSingle(),
        ]);

        setPlans((plansData as Plan[]) ?? []);
        setOffer((offersData as Offer) ?? null);
      } catch (err) {
        console.error('Error loading plans:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const allCurrencyCodes = Object.keys(usdRates).sort();
  const filtered =
    category === 'all' ? plans : plans.filter((p) => p.category === category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-block rounded-full bg-[#668D2D]/15 px-4 py-1 text-xs font-semibold text-[#1B3B2B]">
          4 Months Active Diet + 2 Months Maintenance FREE
        </span>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-[#1B3B2B]">
          Clinical Nutrition Programs
        </h1>
        <p className="mt-2 text-sm text-[#1B3B2B]/70">
          Evidence-based 6-month metabolic care tailored to your health condition, lifestyle, and South Indian kitchen.
        </p>
      </div>

      {/* Dynamic Festival Offer Banner */}
      {offer && (
        <div className="mt-6 rounded-2xl bg-[#ED8053] px-5 py-3 text-center text-white shadow-sm">
          <p className="text-sm font-semibold">
            {offer.title} — Use code <span className="underline">{offer.code}</span> for{' '}
            {offer.discount_type === 'percent'
              ? `${offer.discount_value}% OFF`
              : `₹${offer.discount_value} OFF`}
          </p>
        </div>
      )}

      {/* Global Currency Selector */}
      <div className="mt-6 flex justify-center">
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="rounded-full border border-[#1B3B2B]/20 bg-white px-4 py-2 text-xs font-semibold text-[#1B3B2B] shadow-sm"
        >
          <optgroup label="Popular Regions">
            {POPULAR_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="All World Currencies">
            {allCurrencyCodes
              .filter((code) => !POPULAR_CURRENCIES.some((p) => p.code === code))
              .map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
          </optgroup>
        </select>
      </div>

      {/* Category Filter */}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              category === key
                ? 'bg-[#1B3B2B] text-[#FAF8F5]'
                : 'border border-[#1B3B2B]/20 text-[#1B3B2B] hover:bg-[#1B3B2B]/5'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Plans Grid */}
      {loading ? (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-[#1B3B2B]/5 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#1B3B2B]/15 bg-white p-8 text-center text-sm text-[#1B3B2B]/70">
          No plans found right now. Please check Supabase RLS policy for <code>plans</code>.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((plan) => {
            const isGolden = plan.slug === 'golden-ultra';
            const baseAmount = getDisplayAmount(
              plan.slug,
              plan.base_price,
              currency,
              usdRates
            );
            const { original, final, discount } = calculateFinalPrice(baseAmount, offer);
            const href = `/checkout?plan=${encodeURIComponent(plan.slug)}&currency=${currency}${
              refCode ? `&ref=${encodeURIComponent(refCode)}` : ''
            }`;

            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl p-6 shadow-sm transition ${
                  isGolden
                    ? 'border-2 border-[#C87D32] bg-gradient-to-b from-[#FFFDF7] to-[#FAF8F5] ring-1 ring-[#C87D32]/30'
                    : 'border border-[#1B3B2B]/15 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#668D2D]">
                      {CATEGORY_LABELS[plan.category] ?? plan.category}
                    </span>
                    {isGolden && (
                      <span className="rounded-full bg-[#C87D32] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        Golden Ultra VIP
                      </span>
                    )}
                  </div>

                  <h2 className="mt-1 font-serif text-xl font-bold text-[#1B3B2B]">
                    {plan.name}
                  </h2>
                  <p className="mt-2 text-sm text-[#1B3B2B]/70">{plan.description}</p>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-[#1B3B2B]">
                      {formatMoney(final, currency)}
                    </span>
                    {discount > 0 && (
                      <span className="text-sm line-through text-[#1B3B2B]/40">
                        {formatMoney(original, currency)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#1B3B2B]/60 mt-1">
                    {plan.paid_months} months paid + {plan.free_maintenance_months} months maintenance free
                  </p>
                </div>

                <Link
                  href={href}
                  className={`mt-6 block w-full rounded-xl py-2.5 text-center text-sm font-semibold hover:opacity-95 ${
                    isGolden
                      ? 'bg-[#C87D32] text-white'
                      : 'bg-[#1B3B2B] text-[#FAF8F5]'
                  }`}
                >
                  Choose Plan
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Mandatory Disclaimer + FX Attribution */}
      <div className="mt-10 rounded-xl border border-[#1B3B2B]/10 bg-[#FAF8F5] p-4 text-center text-xs text-[#1B3B2B]/70 space-y-1">
        <p>
          <strong>Supplements Note:</strong> Supplements are optional and suggested strictly based on individual clinical needs and financial affordability.
        </p>
        <p>
          <strong>Medical Disclaimer:</strong> This program provides clinical nutrition and lifestyle guidance and is not a substitute for emergency medical care or physician-prescribed medication.
        </p>
        <p className="pt-1 text-[11px] text-[#1B3B2B]/50">
          Global currency conversion powered by{' '}
          <a
            href="https://www.exchangerate-api.com"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            Rates By Exchange Rate API
          </a>
          .
        </p>
      </div>
    </div>
  );
}

export default function PlansPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="h-64 rounded-2xl bg-[#1B3B2B]/5 animate-pulse" />
        </div>
      }
    >
      <PlansContent />
    </Suspense>
  );
}
