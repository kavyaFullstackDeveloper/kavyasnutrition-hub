"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  fetchUsdRates,
  formatMoney,
  getDisplayAmount,
  Offer,
} from "@/lib/pricing";

const TALLY_FORM_URL = "https://tally.so/r/4a8qVr";
const WHATSAPP_NUMBER = "919553591993";
const CONSULT_INR = 999;

const QUICK_CURRENCIES = ["INR", "USD", "EUR", "GBP"];

interface ConsultationBlockProps {
  defaultCurrency?: string;
  referralCode?: string;
}

export default function ConsultationBlock({
  defaultCurrency = "INR",
  referralCode = "",
}: ConsultationBlockProps) {
  const [currency, setCurrency] = useState(defaultCurrency);
  const [rates, setRates] = useState<Record<string, number>>({});
  const [couponInput, setCouponInput] = useState("");
  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(null);
  const [couponError, setCouponError] = useState("");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    fetchUsdRates().then(setRates).catch(() => {});
  }, []);

  const baseAmount = getDisplayAmount(
    "consultation",
    CONSULT_INR,
    currency,
    rates
  );

  const discountAmount = appliedOffer
    ? appliedOffer.discount_type === "percent"
      ? (baseAmount * appliedOffer.discount_value) / 100
      : Math.min(baseAmount, appliedOffer.discount_value)
    : 0;

  const finalAmount = Math.max(0, Math.round(baseAmount - discountAmount));

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setChecking(true);
    setCouponError("");

    const supabase = createClient();
    if (!supabase) {
      setCouponError("Unable to verify coupon right now.");
      setChecking(false);
      return;
    }

    const { data, error } = await supabase
      .from("offers")
      .select("*")
      .eq("code", code)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) {
      setAppliedOffer(null);
      setCouponError("Invalid or expired coupon code.");
    } else {
      setAppliedOffer(data as Offer);
    }
    setChecking(false);
  };

  const whatsappFreeUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Kavya! I applied coupon ${appliedOffer?.code ?? ""} for a 1-on-1 Clinical Consultation (${currency}). I'm ready to share my Tally intake details.`
  )}`;

  const checkoutUrl = `/checkout?plan=consultation&currency=${encodeURIComponent(
    currency
  )}${referralCode ? `&ref=${encodeURIComponent(referralCode)}` : ""}${
    appliedOffer ? `&coupon=${encodeURIComponent(appliedOffer.code)}` : ""
  }`;

  return (
    <section
      id="consultations"
      className="rounded-3xl border border-[#1B3B2B]/15 bg-[#FAF8F5] p-6 shadow-sm sm:p-8"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#668D2D]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#1B3B2B]">
          <span className="h-2 w-2 rounded-full bg-[#668D2D]" />
          Paid Clinical Access • {formatMoney(finalAmount, currency)}
        </div>

        {/* Global Currency Toggle */}
        <div className="flex items-center gap-1 rounded-full border border-[#1B3B2B]/15 bg-white p-1">
          {QUICK_CURRENCIES.map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => setCurrency(cur)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                currency === cur
                  ? "bg-[#1B3B2B] text-white"
                  : "text-[#1B3B2B]/70 hover:bg-[#1B3B2B]/5"
              }`}
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl space-y-3">
          <h2 className="text-2xl font-bold tracking-tight text-[#1B3B2B] sm:text-3xl">
            Book a Global 1-on-1 Clinical Consultation
          </h2>
          <p className="text-sm leading-relaxed text-[#1B3B2B]/75 sm:text-base">
            Start with a root-cause metabolic &amp; lab review. Your clinical
            coach will then recommend the right{" "}
            <strong className="text-[#1B3B2B]">4+2 Month Package</strong> for
            you, and{" "}
            <strong className="text-[#1B3B2B]">
              100% of this consultation fee is adjusted
            </strong>{" "}
            into your enrolled package.
          </p>
        </div>

        <div className="w-full rounded-2xl border border-[#1B3B2B]/10 bg-white p-5 shadow-sm lg:max-w-sm">
          <div className="flex items-baseline justify-between border-b border-[#1B3B2B]/10 pb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#1B3B2B]/60">
                Clinical Discovery Call ({currency})
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#1B3B2B]">
                  {formatMoney(finalAmount, currency)}
                </span>
                {appliedOffer && (
                  <span className="text-sm text-[#1B3B2B]/40 line-through">
                    {formatMoney(baseAmount, currency)}
                  </span>
                )}
              </div>
            </div>
            <span className="rounded-md bg-[#ED8053]/15 px-2.5 py-1 text-xs font-semibold text-[#ED8053]">
              100% Adjusted
            </span>
          </div>

          <div className="mt-4">
            <label className="text-xs font-medium text-[#1B3B2B]/70">
              Have a coach or clinic coupon?
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="e.g. CONSULT50"
                className="w-full rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2 text-sm text-[#1B3B2B] outline-none focus:border-[#1B3B2B]"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                disabled={checking || !couponInput.trim()}
                className="shrink-0 rounded-xl border border-[#1B3B2B] px-3.5 py-2 text-xs font-semibold text-[#1B3B2B] transition hover:bg-[#1B3B2B] hover:text-white disabled:opacity-50"
              >
                {checking ? "..." : "Apply"}
              </button>
            </div>
            {couponError && (
              <p className="mt-1 text-xs text-red-600">{couponError}</p>
            )}
            {appliedOffer && (
              <p className="mt-1 text-xs font-medium text-[#668D2D]">
                Applied {appliedOffer.code} —{" "}
                {appliedOffer.discount_type === "percent"
                  ? `${appliedOffer.discount_value}% off`
                  : `${formatMoney(appliedOffer.discount_value, currency)} off`}
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            {finalAmount === 0 ? (
              <a
                href={whatsappFreeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-xl bg-[#1B3B2B] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#1B3B2B]/90"
              >
                Book Free Call on WhatsApp
              </a>
            ) : (
              <Link
                href={checkoutUrl}
                className="w-full rounded-xl bg-[#1B3B2B] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#1B3B2B]/90"
              >
                Proceed to Book ({formatMoney(finalAmount, currency)})
              </Link>
            )}

            <a
              href={TALLY_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-xl border border-[#ED8053]/40 bg-[#ED8053]/10 px-4 py-2.5 text-center text-xs font-semibold text-[#1B3B2B] transition hover:bg-[#ED8053]/20"
            >
              Fill Health Intake Form First (Tally) →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
