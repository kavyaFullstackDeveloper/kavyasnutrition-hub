"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface CoachCouponGeneratorProps {
  coachId: string;
}

const DISCOUNT_PRESETS = [
  { label: "0% (No Discount)", value: 0 },
  { label: "10% Off", value: 10 },
  { label: "25% Off", value: 25 },
  { label: "50% Off", value: 50 },
  { label: "100% Free Consult", value: 100 },
];

export default function CoachCouponGenerator({
  coachId,
}: CoachCouponGeneratorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(10);
  const [clientEmail, setClientEmail] = useState("");
  const [note, setNote] = useState("");
  const [creating, setCreating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setGeneratedCode(null);

    if (discountPercent === 0) {
      setError("0% discount selected — you can directly copy the package link below without a coupon.");
      return;
    }

    setCreating(true);
    const supabase = createClient();
    if (!supabase) {
      setError("Connection error. Please try again.");
      setCreating(false);
      return;
    }

    const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
    const shortCoach = coachId.replace(/[^A-Z0-9]/g, "").slice(-4) || "HUB";
    const uniqueCode = `KN-${shortCoach}-${discountPercent}-${randomPart}`;
    
    const { error: insertErr } = await supabase.from("offers").insert({
      code: uniqueCode,
      title: note.trim() || `${discountPercent}% Off Coach Coupon (${coachId})`, // <-- IDE OKKA LINE ADD
      discount_type: "percent",
      discount_value: discountPercent,
      is_active: true,
      max_uses: 1,
      uses_count: 0,
      created_by_coach_id: coachId,
      assigned_to_email: clientEmail.trim().toLowerCase() || null,
      note: note.trim() || `Coach ${coachId} custom ${discountPercent}% coupon`,
    });

    if (insertErr) {
      setError(insertErr.message);
    } else {
      setGeneratedCode(uniqueCode);
      setClientEmail("");
      setNote("");
    }
    setCreating(false);
  };

  if (!isOpen) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[#1B3B2B]/25 bg-white px-5 py-3.5">
        <p className="text-xs text-[#1B3B2B]/75">
          <strong>Coupons are optional:</strong> Send any package link directly
          below, or generate a 1-time coupon only when needed.
        </p>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="shrink-0 rounded-xl border border-[#1B3B2B] px-4 py-2 text-xs font-semibold text-[#1B3B2B] transition hover:bg-[#1B3B2B] hover:text-white"
        >
          + Generate Optional Coupon
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-[#1B3B2B]/15 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#ED8053]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#ED8053]">
            Optional • 1-Time Use Only
          </span>
          <h3 className="mt-2 text-lg font-bold text-[#1B3B2B]">
            Generate Situation-Based Client Coupon
          </h3>
          <p className="text-xs text-[#1B3B2B]/70">
            Tagged with your Coach ID (<span className="font-mono">{coachId}</span>).
            Leave closed to recommend packages at full price (0%).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#1B3B2B]/60 hover:bg-[#FAF8F5]"
        >
          Hide ✕
        </button>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {DISCOUNT_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => {
                setDiscountPercent(preset.value);
                setError("");
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                discountPercent === preset.value
                  ? "bg-[#1B3B2B] text-white"
                  : "border border-[#1B3B2B]/20 bg-[#FAF8F5] text-[#1B3B2B]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="email"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="Client email (optional)"
            className="rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Reason (e.g. Student / Financial Support)"
            className="rounded-xl border border-[#1B3B2B]/20 bg-[#FAF8F5] px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-xs text-[#ED8053] font-medium">{error}</p>}

        {generatedCode && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#668D2D]/30 bg-[#668D2D]/10 px-4 py-3">
            <div>
              <p className="text-xs font-medium text-[#1B3B2B]/70">
                1-Time Coupon Ready:
              </p>
              <p className="font-mono text-base font-bold text-[#1B3B2B]">
                {generatedCode}
              </p>
            </div>
             <button
  type="button"
  onClick={async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setGeneratedCode(null); // Clears displayed coupon after copying
      }, 1500);
    } catch {
      alert(`Copy this code: ${generatedCode}`);
    }
  }}
  className="rounded-xl bg-[#1B3B2B] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#668D2D]"
>
  {copied ? "✓ Copied!" : "Copy Code"}
</button>

          </div>
        )}

        <button
          type="submit"
          disabled={creating}
          className="w-full rounded-xl bg-[#1B3B2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1B3B2B]/90 disabled:opacity-50"
        >
          {creating
            ? "Generating..."
            : discountPercent === 0
            ? "No Coupon Needed (Use Direct Package Link)"
            : `Generate 1-Time ${discountPercent}% Coupon`}
        </button>
      </form>
    </div>
  );
}
