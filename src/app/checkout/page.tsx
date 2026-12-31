"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  fetchUsdRates,
  formatMoney,
  Offer,
  Plan,
} from "@/lib/pricing";

const TALLY_FORM_URL = "https://tally.so/r/4a8qVr";
const WHATSAPP_NUMBER = "919553591993";

const INDIA_PAYMENT_DETAILS = {
  upiId: "kavya.why@oksbi",
  accountName: "YADLA KAVYA",
  accountNumber: "33272676799",
  ifsc: "SBIN0002697",
  bankName: "State Bank of India (Bhattiprolu)",
};

const GLOBAL_PAYMENT_DETAILS = {
  paypal: "paypal.me/kavyasnutrition",
  wise: "wise.com/pay/kavyasnutrition",
  note: "Include your full name & plan in the transfer reference.",
};

const FALLBACK_INR_PRICES: Record<string, number> = {
  consultation: 999,
  "basic-lifestyle": 6000,
  "weight-gain": 7000,
  "diabetes-pcod": 8000,
  "postpartum-care": 8000,
  "gut-health": 10000,
  "clinical-serious": 12000,
  "premium-4-2": 12000,
  "couple-pack": 11000,
  "family-3-pack": 15000,
  "family-4-pack": 20000,
  "golden-ultra": 25000,
};

const VIRTUAL_CONSULT_PLAN = {
  id: "consultation",
  slug: "consultation",
  name: "1-on-1 Clinical Consultation",
  category: "individual",
  base_price: 999,
  paid_months: 0,
  free_maintenance_months: 0,
  price_inr: 999,
  price_usd: 25,
  duration_months: 0,
  description: "30-min deep dive. 100% adjusted in any 4+2 Month Package.",
  is_active: true,
} as unknown as Plan;

function CheckoutContent() {
  const searchParams = useSearchParams();
  const planSlug = searchParams.get("plan") || "basic-lifestyle";
  const initialCurrency = (searchParams.get("currency") || "INR").toUpperCase();
  const initialRef = searchParams.get("ref") || "";
  const initialCoupon = (searchParams.get("coupon") || "").toUpperCase();

  const [currency, setCurrency] = useState(initialCurrency);
  const [rates, setRates] = useState<Record<string, number>>({});
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(true);

  const [couponInput, setCouponInput] = useState(initialCoupon);
  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [couponError, setCouponError] = useState(false);

  // Customer & Proof fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [referralCode, setReferralCode] = useState(initialRef);
  const [paymentMethod, setPaymentMethod] = useState(
    initialCurrency === "INR" ? "upi" : "wise"
  );
  const [utrRef, setUtrRef] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [orderSuccessId, setOrderSuccessId] = useState<string | null>(null);

  const isIndia = currency === "INR";

  useEffect(() => {
    fetchUsdRates().then(setRates).catch(() => {});
  }, []);

  // Load plan (or virtual consultation)
  useEffect(() => {
    const loadPlan = async () => {
      setLoadingPlan(true);
      if (planSlug === "consultation") {
        setPlan(VIRTUAL_CONSULT_PLAN);
        setLoadingPlan(false);
        return;
      }

      const supabase = createClient();
      if (!supabase) {
        setLoadingPlan(false);
        return;
      }

      const { data } = await supabase
        .from("plans")
        .select("*")
        .eq("slug", planSlug)
        .eq("is_active", true)
        .maybeSingle();

      setPlan((data as Plan) || null);
      setLoadingPlan(false);
    };

    loadPlan();
  }, [planSlug]);

  // Auto-apply coupon from URL if provided
  useEffect(() => {
    if (initialCoupon) {
      verifyCoupon(initialCoupon);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCoupon]);

  const verifyCoupon = async (codeToVerify?: string) => {
    const code = (codeToVerify ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponError(false);
    setCouponMsg("Checking...");

    const supabase = createClient();
    if (!supabase) {
      setCouponError(true);
      setCouponMsg("Unable to connect right now.");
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
      setCouponError(true);
      setCouponMsg("Invalid or expired coupon.");
      return;
    }

    setAppliedOffer(data as Offer);
    setCouponError(false);
    setCouponMsg(`Applied ${data.code}!`);
    setCouponInput("");
  };

  const handleRemoveCoupon = () => {
    setAppliedOffer(null);
    setCouponInput("");
    setCouponMsg("");
    setCouponError(false);
  };

  // Resolve real INR & Global prices even if DB column name differs
  const p = plan as unknown as Record<string, number | undefined> | null;
  const dbInr = Number(
    p?.price_inr ?? p?.base_price_inr ?? p?.inr_price ?? p?.amount_inr ?? 0
  );
  const resolvedInr = dbInr > 0 ? dbInr : FALLBACK_INR_PRICES[planSlug] ?? 0;

  const dbUsd = Number(p?.price_usd ?? p?.base_price_usd ?? 0);
  const resolvedUsd =
    planSlug === "consultation"
      ? 25
      : dbUsd > 0
      ? dbUsd
      : Math.round(resolvedInr / 83);

  const usdRate = Number(rates[currency] ?? 1);
  const baseAmount = plan
    ? isIndia
      ? resolvedInr
      : currency === "USD"
      ? resolvedUsd
      : Math.round(resolvedUsd * usdRate)
    : 0;

  const finalAmount = (() => {
    if (!appliedOffer || !plan) return Math.round(baseAmount);

    const discountType = String(
      (appliedOffer as unknown as { discount_type?: string }).discount_type ?? ""
    ).toLowerCase();
    const discountValue = Number(
      (appliedOffer as unknown as { discount_value?: number }).discount_value ?? 0
    );

    if (discountType === "percent" || discountType === "percentage") {
      return Math.max(
        0,
        Math.round(baseAmount - (baseAmount * discountValue) / 100)
      );
    }

    return Math.max(0, Math.round(baseAmount - discountValue));
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!plan) return setSubmitError("Selected plan not found.");
    if (!disclaimerAccepted) {
      return setSubmitError(
        "Please accept the supplements & medical disclaimer to continue."
      );
    }
    if (!utrRef.trim()) {
      return setSubmitError(
        "Please enter your UTR / Transaction Reference Number."
      );
    }

    setSubmitting(true);
    const supabase = createClient();
    if (!supabase) {
      setSubmitError("Connection error. Please try again.");
      setSubmitting(false);
      return;
    }

    let proofPath: string | null = null;

    if (proofFile) {
      const ext = proofFile.name.split(".").pop() || "jpg";
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("payment-proofs")
        .upload(fileName, proofFile, { upsert: false });

      if (uploadErr) {
        setSubmitError(`Proof upload failed: ${uploadErr.message}`);
        setSubmitting(false);
        return;
      }
      proofPath = fileName;
    }

    const { data: order, error: insertErr } = await supabase
      .from("payment_orders")
      .insert({
        plan_slug: plan.slug,
        plan_name: plan.name,
        customer_name: fullName.trim(),
        customer_email: email.trim(),
        whatsapp_number: whatsapp.trim(),
        currency,
        base_amount: baseAmount,
        final_amount: finalAmount,
        coupon_code: appliedOffer?.code || null,
        referral_code: referralCode.trim().toUpperCase() || null,
        payment_method: paymentMethod,
        utr_reference: utrRef.trim(),
        proof_storage_path: proofPath,
        status: "pending_verification",
      })
      .select("id")
      .single();

    if (insertErr) {
      setSubmitError(insertErr.message);
      setSubmitting(false);
      return;
    }

    setOrderSuccessId(order.id);
    setAppliedOffer(null);
    setCouponInput("");
    setSubmitting(false);
  };

  if (loadingPlan) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-[#1B3B2B]">
        Loading checkout details...
      </div>
    );
  }

  if (orderSuccessId) {
    const waText = encodeURIComponent(
      `Hi Kavya! I just submitted my payment proof for *${plan?.name}* (${formatMoney(
        finalAmount,
        currency
      )}).\nOrder ID: ${orderSuccessId}\nUTR/Ref: ${utrRef}\nName: ${fullName}`
    );

    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-3xl border border-[#668D2D]/30 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#668D2D]/15 text-2xl">
            ✓
          </div>
          <h1 className="text-2xl font-bold text-[#1B3B2B]">
            Payment Submitted for Verification
          </h1>
          <p className="mt-2 text-sm text-[#1B3B2B]/75">
            Thank you, <strong>{fullName}</strong>! Our clinical team will
            verify your transfer and activate your access shortly.
          </p>
          <p className="mt-3 rounded-xl bg-[#FAF8F5] px-4 py-2 font-mono text-xs text-[#1B3B2B]/80">
            Order ID: {orderSuccessId}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#1B3B2B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1B3B2B]/90"
            >
              Notify Us on WhatsApp for Faster Activation
            </a>
            <a
              href={TALLY_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[#ED8053] bg-[#ED8053]/10 px-5 py-3 text-sm font-semibold text-[#1B3B2B] hover:bg-[#ED8053]/20"
            >
              Complete Your Health Intake Form (Tally) →
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#1B3B2B]">Plan not found</h1>
        <Link
          href="/plans"
          className="mt-4 inline-block rounded-xl bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white"
        >
          View All Plans
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/plans"
        className="text-sm font-medium text-[#1B3B2B]/70 hover:text-[#1B3B2B]"
      >
        ← Back to Plans
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-12">
        {/* Left: Summary & Payment Instructions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#1B3B2B]/15 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#668D2D]">
                  Order Summary
                </p>
                <h1 className="mt-1 text-xl font-bold text-[#1B3B2B]">
                  {plan.name}
                </h1>
              </div>
              <select
                value={currency}
                onChange={(e) => {
                  setCurrency(e.target.value);
                  setPaymentMethod(e.target.value === "INR" ? "upi" : "wise");
                }}
                className="rounded-lg border border-[#1B3B2B]/20 bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold text-[#1B3B2B]"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="EUR">EUR (€)</option>
                <option value="AED">AED</option>
                <option value="CAD">CAD</option>
                <option value="AUD">AUD</option>
              </select>
            </div>

            {/* Coupon */}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase());
                  if (couponError) {
                    setCouponError(false);
                    setCouponMsg("");
                  }
                }}
                placeholder="Coupon code (optional)"
                className="w-full rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2 text-sm text-[#1B3B2B]"
              />
              <button
                type="button"
                onClick={() => verifyCoupon()}
                className="shrink-0 rounded-xl border border-[#1B3B2B] px-3.5 py-2 text-xs font-semibold text-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-white"
              >
                Apply
              </button>
            </div>

            {couponMsg && (
              <div className="mt-1.5 flex items-center justify-between text-xs font-medium">
                <span className={couponError ? "text-red-600" : "text-[#668D2D]"}>
                  {couponMsg}
                </span>
                {appliedOffer && (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-[#ED8053] underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            )}

            <div className="mt-5 space-y-2 border-t border-[#1B3B2B]/10 pt-4 text-sm">
              <div className="flex justify-between text-[#1B3B2B]/70">
                <span>Subtotal</span>
                <span>{formatMoney(baseAmount, currency)}</span>
              </div>
              {appliedOffer && (
                <div className="flex justify-between font-medium text-[#668D2D]">
                  <span>Discount ({appliedOffer.code})</span>
                  <span>
                    -{formatMoney(baseAmount - finalAmount, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-lg font-bold text-[#1B3B2B]">
                <span>Total Payable</span>
                <span>{formatMoney(finalAmount, currency)}</span>
              </div>
            </div>
          </div>

          {/* Payment Instructions */}
          <div className="rounded-3xl border border-[#1B3B2B]/15 bg-[#1B3B2B] p-6 text-[#FAF8F5]">
            <h2 className="text-base font-bold">
              {isIndia
                ? "India Payment Details (UPI / Bank)"
                : "International Payment (PayPal / Wise)"}
            </h2>
            {isIndia ? (
              <div className="mt-3 space-y-1.5 text-sm text-[#FAF8F5]/90">
                <p>
                  <span className="opacity-70">UPI ID:</span>{" "}
                  <strong>{INDIA_PAYMENT_DETAILS.upiId}</strong>
                </p>
                <p>
                  <span className="opacity-70">Account Name:</span>{" "}
                  {INDIA_PAYMENT_DETAILS.accountName}
                </p>
                <p>
                  <span className="opacity-70">Account No:</span>{" "}
                  {INDIA_PAYMENT_DETAILS.accountNumber}
                </p>
                <p>
                  <span className="opacity-70">IFSC:</span>{" "}
                  {INDIA_PAYMENT_DETAILS.ifsc}
                </p>
                <p>
                  <span className="opacity-70">Bank:</span>{" "}
                  {INDIA_PAYMENT_DETAILS.bankName}
                </p>

                <div className="mt-4 overflow-hidden rounded-2xl bg-white p-2.5 text-center">
                  <img
                    src="/images/upi-qr.jpeg"
                    alt="UPI QR Code - kavya.why@oksbi"
                    className="mx-auto w-48 rounded-xl"
                  />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#1B3B2B]">
                    Scan to pay with any UPI app
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-1.5 text-sm text-[#FAF8F5]/90">
                <p>
                  <span className="opacity-70">Wise:</span>{" "}
                  <strong>{GLOBAL_PAYMENT_DETAILS.wise}</strong>
                </p>
                <p>
                  <span className="opacity-70">PayPal:</span>{" "}
                  <strong>{GLOBAL_PAYMENT_DETAILS.paypal}</strong>
                </p>
                <p className="pt-1 text-xs opacity-75">
                  {GLOBAL_PAYMENT_DETAILS.note}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Proof Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-[#1B3B2B]/15 bg-white p-6 shadow-sm lg:col-span-7"
        >
          <h2 className="text-xl font-bold text-[#1B3B2B]">
            Your Details &amp; Payment Proof
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#1B3B2B]">
                Full Name *
              </label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1B3B2B]">
                Email Address *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#1B3B2B]">
                WhatsApp Number (with country code) *
              </label>
              <input
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1 w-full rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1B3B2B]">
                Referral / Coach Code (optional)
              </label>
              <input
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="FRIEND / COACH"
                className="mt-1 w-full rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#1B3B2B]">
                Payment Method *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2.5 text-sm"
              >
                {isIndia ? (
                  <>
                    <option value="upi">UPI (GPay / PhonePe / Paytm)</option>
                    <option value="bank_transfer">IMPS / NEFT / Bank</option>
                  </>
                ) : (
                  <>
                    <option value="wise">Wise Transfer</option>
                    <option value="paypal">PayPal</option>
                    <option value="intl_bank">International Wire</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1B3B2B]">
                UTR / Transaction Reference *
              </label>
              <input
                required
                value={utrRef}
                onChange={(e) => setUtrRef(e.target.value)}
                placeholder="e.g. 4291XXXXXXXX"
                className="mt-1 w-full rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#1B3B2B]">
              Upload Payment Screenshot (recommended)
            </label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setProofFile(e.target.files?.[0] || null)}
              className="mt-1 w-full rounded-xl border border-dashed border-[#1B3B2B]/30 bg-[#FAF8F5] px-3 py-3 text-xs text-[#1B3B2B]"
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-[#ED8053]/30 bg-[#ED8053]/10 p-3.5 text-xs leading-relaxed text-[#1B3B2B]">
            <input
              type="checkbox"
              checked={disclaimerAccepted}
              onChange={(e) => setDisclaimerAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#1B3B2B]"
            />
            <span>
              <strong>Medical &amp; Supplements Disclaimer:</strong> I
              understand that nutrition plans and optional supplement guidance
              are for wellness and clinical support only, and do not replace
              emergency medical care or prescribed medication from my physician.
            </span>
          </label>

          {submitError && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#1B3B2B] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1B3B2B]/90 disabled:opacity-50"
          >
            {submitting
              ? "Submitting Proof..."
              : `Submit Payment Proof (${formatMoney(finalAmount, currency)})`}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-[#1B3B2B]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
