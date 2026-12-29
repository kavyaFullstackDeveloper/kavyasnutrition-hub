'use client';

import React, { useMemo, useRef, useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Copy,
  Check,
  Smartphone,
  Upload,
  Globe,
  ShieldCheck,
  ArrowLeft,
  MessageCircle,
  Tag,
  AlertCircle,
  Loader2,
  CalendarPlus,
  FlaskConical,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  calculateReferralCommission,
  buildGoogleCalendarUrl,
} from '@/lib/referralEngine';

type Currency = 'INR' | 'USD' | 'EUR' | 'GBP';

interface CheckoutPackage {
  id: string;
  title: string;
  durationWeeks: number;
  prices: Record<Currency, number>;
  planType: 'consultation' | 'app_subscription' | 'clinical_package';
}

const CHECKOUT_PACKAGES: CheckoutPackage[] = [
  {
    id: 'clinical-consultation-999',
    title: 'Initial Clinical Consultation (₹999 + Report Analysis)',
    durationWeeks: 1,
    prices: { INR: 999, USD: 25, EUR: 22, GBP: 19 },
    planType: 'consultation',
  },
  {
    id: 'app-subscription',
    title: 'App-Only Subscription (Monthly)',
    durationWeeks: 4,
    prices: { INR: 499, USD: 7, EUR: 6, GBP: 5 },
    planType: 'app_subscription',
  },
  {
    id: 'weight-loss',
    title: 'Weight Loss',
    durationWeeks: 12,
    prices: { INR: 12999, USD: 179, EUR: 165, GBP: 145 },
    planType: 'clinical_package',
  },
  {
    id: 'healthy-weight-gain',
    title: 'Healthy Weight Gain',
    durationWeeks: 12,
    prices: { INR: 11999, USD: 165, EUR: 155, GBP: 135 },
    planType: 'clinical_package',
  },
  {
    id: 'diabetes-remission',
    title: 'Diabetes & Metabolic Remission',
    durationWeeks: 12,
    prices: { INR: 14999, USD: 199, EUR: 185, GBP: 159 },
    planType: 'clinical_package',
  },
  {
    id: 'diabetes-comorbidities',
    title: 'Diabetes + Comorbidities',
    durationWeeks: 16,
    prices: { INR: 18999, USD: 249, EUR: 229, GBP: 199 },
    planType: 'clinical_package',
  },
  {
    id: 'pcod-infertility',
    title: 'PCOD & Infertility Reset',
    durationWeeks: 12,
    prices: { INR: 13999, USD: 189, EUR: 175, GBP: 149 },
    planType: 'clinical_package',
  },
  {
    id: 'super-gut',
    title: 'Super Gut Health',
    durationWeeks: 8,
    prices: { INR: 9999, USD: 139, EUR: 129, GBP: 109 },
    planType: 'clinical_package',
  },
  {
    id: 'postpartum-lactation',
    title: 'Postpartum & Lactating Mothers',
    durationWeeks: 10,
    prices: { INR: 12499, USD: 169, EUR: 159, GBP: 135 },
    planType: 'clinical_package',
  },
  {
    id: 'healthy-lifestyle',
    title: 'Healthy Lifestyle Maintenance',
    durationWeeks: 12,
    prices: { INR: 10999, USD: 149, EUR: 139, GBP: 119 },
    planType: 'clinical_package',
  },
  {
    id: 'body-reshaping',
    title: 'Body Reshaping',
    durationWeeks: 12,
    prices: { INR: 14499, USD: 195, EUR: 179, GBP: 155 },
    planType: 'clinical_package',
  },
];

const BASIC_BLOOD_TESTS = [
  '1) Lipid Profile Test',
  '2) HbA1c',
  '3) Hemoglobin',
  '4) Thyroid',
  '5) Creatinine',
  '6) Vit D',
  '7) Vit B12',
];

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const UPI_ID = 'kavya.why@oksbi';
const WHATSAPP_NUMBER = '919553591993';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const initialPkgId = searchParams.get('package') || 'clinical-consultation-999';
  const initialCurrency = (searchParams.get('currency') as Currency) || 'INR';
  const initialDate = searchParams.get('date') || '2026-12-30';
  const initialSlot = searchParams.get('slot') || '10:00 AM IST';

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const reportInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    CHECKOUT_PACKAGES.some((p) => p.id === initialPkgId)
      ? initialPkgId
      : 'clinical-consultation-999'
  );
  const [currency, setCurrency] = useState<Currency>(
    ['INR', 'USD', 'EUR', 'GBP'].includes(initialCurrency) ? initialCurrency : 'INR'
  );

  // Client & Referral fields
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [bloodReportFiles, setBloodReportFiles] = useState<File[]>([]);

  // UPI Verification fields
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Submission states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    message: string;
    calendarUrl: string;
    whatsappUrl: string;
  } | null>(null);

  const selectedPackage = useMemo(
    () => CHECKOUT_PACKAGES.find((p) => p.id === selectedPkgId) || CHECKOUT_PACKAGES[0],
    [selectedPkgId]
  );

  const amount = selectedPackage.prices[currency];
  const symbol = CURRENCY_SYMBOLS[currency];

  const commissionPreview = useMemo(
    () => calculateReferralCommission(amount, referralCode),
    [amount, referralCode]
  );

  const upiDeepLink = useMemo(() => {
    const base = `upi://pay?pa=${UPI_ID}&pn=Kavyas%20Nutrition&cu=INR`;
    return currency === 'INR' ? `${base}&am=${amount}` : base;
  }, [amount, currency]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2500);
    } catch {
      setErrorMsg('Please copy manually: kavya.why@oksbi');
    }
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotFile(file);
    setScreenshotPreview(URL.createObjectURL(file));
  };

  const handleReportsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setBloodReportFiles(files);
  };

  const buildPostPaymentLinks = (utrOrMode: string) => {
    const details = `Kavyasnutrition ${selectedPackage.title} | Client: ${clientName} (${clientPhone}) | Ref: ${referralCode || 'Direct'} | Payment Ref: ${utrOrMode}`;
    const calendarUrl = buildGoogleCalendarUrl({
      title: `Kavyasnutrition: ${selectedPackage.title}`,
      dateYmd: initialDate,
      timeSlot: initialSlot,
      details,
    });
    const whatsappText = encodeURIComponent(
      `Hi Kavyasnutrition! I have submitted payment for:\n` +
        `• Service: ${selectedPackage.title}\n` +
        `• Amount: ${symbol}${amount} ${currency}\n` +
        `• Name: ${clientName}\n` +
        `• Phone: ${clientPhone}\n` +
        `• Slot: ${initialDate} at ${initialSlot}\n` +
        `• Ref ID: ${referralCode.trim().toUpperCase() || 'Direct'}\n` +
        `• Payment Ref / UTR: ${utrOrMode}\n` +
        `• Blood Reports Attached: ${bloodReportFiles.length}`
    );
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`;
    return { calendarUrl, whatsappUrl };
  };

  const handleUpiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessInfo(null);

    const cleanedUtr = utrNumber.replace(/\s+/g, '');
    if (!/^\d{12}$/.test(cleanedUtr)) {
      setErrorMsg('Please enter a valid 12-digit UPI UTR / Reference Number.');
      return;
    }

    setSubmitting(true);
    try {
      let screenshotUrl: string | null = null;
      const supabase = createClient();

      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (screenshotFile) {
          const safeName = screenshotFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          const storagePath = `upi-proofs/${Date.now()}-${safeName}`;
          const { error: uploadErr } = await supabase.storage
            .from('payment-proofs')
            .upload(storagePath, screenshotFile);

          if (!uploadErr) {
            const { data: pub } = supabase.storage
              .from('payment-proofs')
              .getPublicUrl(storagePath);
            screenshotUrl = pub.publicUrl;
          }
        }

        await supabase.from('orders').insert({
          client_id: user?.id || null,
          client_name: clientName.trim(),
          client_phone: clientPhone.trim(),
          client_email: clientEmail.trim() || null,
          package_id: selectedPackage.id,
          package_title: selectedPackage.title,
          plan_type: selectedPackage.planType,
          duration_weeks: selectedPackage.durationWeeks,
          amount,
          currency: 'INR',
          referral_code: referralCode.trim().toUpperCase() || null,
          referral_role: commissionPreview.role,
          commission_rate: commissionPreview.rate,
          commission_amount: commissionPreview.amount,
          payment_method: 'direct_upi',
          upi_id: UPI_ID,
          utr_number: cleanedUtr,
          screenshot_url: screenshotUrl,
          status: 'pending_verification',
        });
      }

      // Local mirror for immediate Admin Queue review
      const existingRaw = localStorage.getItem('kh_pending_upi_orders');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift({
        id: `ord-${Date.now()}`,
        client_name: clientName.trim(),
        client_phone: clientPhone.trim(),
        client_email: clientEmail.trim(),
        package_id: selectedPackage.id,
        package_title: selectedPackage.title,
        plan_type: selectedPackage.planType,
        amount,
        currency: 'INR',
        referral_code: referralCode.trim().toUpperCase() || null,
        utr_number: cleanedUtr,
        screenshot_url: screenshotPreview,
        status: 'pending_verification',
        created_at: new Date().toISOString(),
      });
      localStorage.setItem('kh_pending_upi_orders', JSON.stringify(existing));

      const links = buildPostPaymentLinks(cleanedUtr);
      setSuccessInfo({
        message: `Payment submitted! UTR ${cleanedUtr} is pending verification.`,
        ...links,
      });
      setUtrNumber('');
      setScreenshotFile(null);
      setScreenshotPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setSubmitting(false);
    }
  };

  const handleGlobalRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const links = buildPostPaymentLinks('Global Link Requested');
      window.open(links.whatsappUrl, '_blank', 'noopener,noreferrer');
      setSuccessInfo({
        message:
          'Your Global / NRI payment request has been opened in WhatsApp for instant link settlement.',
        ...links,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/plans"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B]/70 transition hover:text-[#ED8053]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Clinical Packages</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-[2rem] bg-[#1B3B2B] p-6 text-white shadow-xl space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#ED8053]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure Clinical Checkout
            </span>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-white/60">
                Selected Service / Package
              </label>
              <select
                value={selectedPkgId}
                onChange={(e) => setSelectedPkgId(e.target.value)}
                className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-[#ED8053]"
              >
                {CHECKOUT_PACKAGES.map((pkg) => (
                  <option key={pkg.id} value={pkg.id} className="text-[#1B3B2B]">
                    {pkg.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                Select Currency
              </p>
              <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-white/10 p-1">
                {(['INR', 'USD', 'EUR', 'GBP'] as Currency[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      currency === c
                        ? 'bg-[#ED8053] text-white'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {CURRENCY_SYMBOLS[c]} {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/15 pt-4 space-y-2">
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-sm font-semibold text-white/80">Total Payable</span>
                <span className="font-editorial text-3xl font-bold text-white">
                  {symbol}
                  {amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* 7 Basic Fasting Blood Tests Requirement Box */}
          <div className="wellness-card border-[#668D2D]/30 bg-[#FAF8F5] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#668D2D]">
              <FlaskConical className="h-4 w-4" />
              <span>Required Blood Tests (To Suggest Diet)</span>
            </div>
            <ul className="grid grid-cols-2 gap-1.5 text-[11px] font-medium text-[#1B3B2B]/85">
              {BASIC_BLOOD_TESTS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="text-[11px] leading-relaxed text-[#1B3B2B]/70">
              Need to give blood in <strong>fasting, before 8 AM</strong>, without
              drinking tea/coffee (you can drink water). If any tests were taken in the{' '}
              <strong>last 3 months</strong>, the same can be produced. Additional health
              screening tests may be suggested personally if needed.
            </p>
          </div>

          {/* Unique Coach / Client Referral ID Box */}
          <div className="wellness-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#668D2D]">
              <Tag className="h-3.5 w-3.5" />
              <span>Referral ID (Coach or Client)</span>
            </div>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="Enter unique ID (e.g. KN-COACH-4821 or KN-CL-9034)"
              className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-semibold uppercase tracking-wide outline-none focus:border-[#ED8053]"
            />
            {referralCode.trim() && (
              <p className="text-[11px] font-semibold text-[#668D2D]">
                Attribution: {commissionPreview.label}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-7">
          <div className="wellness-card p-6 sm:p-8 space-y-6">
            {currency === 'INR' ? (
              <form onSubmit={handleUpiSubmit} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
                      Pay via Official UPI QR
                    </h1>
                    <p className="text-xs text-[#1B3B2B]/70">
                      Instant payment via GPay, PhonePe, Paytm, or BHIM.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
                    INR Direct UPI
                  </span>
                </div>

                <div className="flex flex-col items-center gap-5 rounded-3xl border border-[#1B3B2B]/10 bg-[#FAF8F5] p-6 sm:flex-row">
                  <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-2xl border border-[#1B3B2B]/10 bg-white p-2 shadow-sm">
                    <Image
                      src="/assets/payments/upi-qr.png"
                      alt="Kavyasnutrition Official UPI QR Code"
                      fill
                      sizes="176px"
                      className="object-contain p-1"
                    />
                  </div>

                  <div className="flex-1 space-y-3 text-center sm:text-left">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
                        Official UPI ID
                      </p>
                      <p className="font-editorial text-xl font-bold text-[#1B3B2B]">
                        {UPI_ID}
                      </p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-2.5 sm:justify-start">
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#ED8053]"
                      >
                        {copiedUpi ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedUpi ? 'Copied!' : `Copy UPI ID (${UPI_ID})`}</span>
                      </button>

                      <a
                        href={upiDeepLink}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#668D2D] bg-white px-4 py-2 text-xs font-semibold text-[#668D2D] transition hover:bg-[#668D2D] hover:text-white"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>Open UPI App</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Client Details */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  />
                  <input
                    required
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="WhatsApp / Phone *"
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  />
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="Email Address (for login & reminders)"
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053] sm:col-span-2"
                  />
                </div>

                {/* Blood Report Upload */}
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-[#1B3B2B]/20 bg-[#FAF8F5] p-3.5 transition hover:border-[#668D2D]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1B3B2B] shadow-sm">
                    <FlaskConical className="h-5 w-5 text-[#668D2D]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[#1B3B2B]">
                      {bloodReportFiles.length > 0
                        ? `${bloodReportFiles.length} Blood Report(s) Selected`
                        : 'Upload Blood Test Reports (PDF / JPG)'}
                    </p>
                    <p className="text-[11px] text-[#1B3B2B]/60">
                      Upload last 3 months reports if available.
                    </p>
                  </div>
                  <input
                    ref={reportInputRef}
                    type="file"
                    multiple
                    accept=".pdf,image/*"
                    onChange={handleReportsChange}
                    className="hidden"
                  />
                </label>

                {/* 12-Digit UTR & Screenshot */}
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#1B3B2B]/70">
                      12-Digit UPI UTR / Reference Number *
                    </label>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 12-digit UTR number from your UPI app"
                      className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-semibold tracking-widest outline-none focus:border-[#ED8053]"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-[#668D2D]/35 bg-[#FAF8F5] p-3.5 transition hover:border-[#ED8053]">
                    {screenshotPreview ? (
                      <img
                        src={screenshotPreview}
                        alt="UPI payment screenshot preview"
                        className="h-12 w-12 rounded-xl object-cover border border-[#1B3B2B]/10"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#668D2D] shadow-sm">
                        <Upload className="h-5 w-5" />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-xs font-bold text-[#1B3B2B]">
                        {screenshotPreview
                          ? 'Change Payment Screenshot'
                          : 'Upload Payment Screenshot (Optional)'}
                      </p>
                      <p className="text-[11px] text-[#1B3B2B]/60">
                        Speeds up verification in our Admin queue.
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {successInfo && (
                  <div className="space-y-3 rounded-2xl border border-[#668D2D]/30 bg-[#668D2D]/10 p-4 text-xs text-[#1B3B2B]">
                    <div className="flex items-start gap-2 font-semibold">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#668D2D]" />
                      <span>{successInfo.message}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={successInfo.calendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-[11px] font-semibold text-white"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        <span>Add to Google Calendar</span>
                      </a>
                      <a
                        href={successInfo.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D] px-4 py-2 text-[11px] font-semibold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Send WhatsApp Alert to Coach</span>
                      </a>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ED8053] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#D96A3D] disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {submitting
                      ? 'Submitting Payment…'
                      : 'Submit Payment for Verification'}
                  </span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleGlobalRequest} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
                      Global / NRI Payment Desk
                    </h1>
                    <p className="text-xs text-[#1B3B2B]/70">
                      International Card &amp; Wise link settlement in {currency}.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1B3B2B]/10 px-3 py-1 text-xs font-semibold text-[#1B3B2B]">
                    <Globe className="h-3.5 w-3.5 text-[#668D2D]" />
                    {currency}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  />
                  <input
                    required
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="WhatsApp with Country Code *"
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  />
                  <input
                    required
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="Email Address *"
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053] sm:col-span-2"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#668D2D] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B3B2B] disabled:opacity-60"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Request Global / Wise Link on WhatsApp</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#1B3B2B]/60">
          Loading checkout…
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
