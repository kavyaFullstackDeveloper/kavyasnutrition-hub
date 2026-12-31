"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatMoney, Plan } from "@/lib/pricing";
import CoachCouponGenerator from "@/components/CoachCouponGenerator";

type UserRole = "client" | "coach" | "admin" | null;

const ADMIN_EMAILS = [
  "kavya.why@gmail.com",
  "kavyasnutrition@gmail.com",
];
const ADMIN_PHONES = ["9553591993", "6301915579"];

const FALLBACK_INR_PRICES: Record<string, number> = {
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

function getPlanInrPrice(plan: Plan): number {
  const p = plan as unknown as Record<string, number | undefined>;
  const dbPrice = Number(
    p.price_inr ??
      p.base_price_inr ??
      p.inr_price ??
      p.amount_inr ??
      p.price ??
      0
  );
  return dbPrice > 0 ? dbPrice : FALLBACK_INR_PRICES[plan.slug] ?? 0;
}

export default function PackagesGate() {
  const [role, setRole] = useState<UserRole>(null);
  const [coachId, setCoachId] = useState<string | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAccess = async () => {
      const supabase = createClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setRole(null);
        setLoading(false);
        return;
      }

      const userEmail = user.email?.toLowerCase() ?? "";
      const userPhone = (user.phone ?? "").replace(/\D/g, "");

      const isDirectAdmin =
        (userEmail && ADMIN_EMAILS.includes(userEmail)) ||
        (userPhone && ADMIN_PHONES.some((p) => userPhone.endsWith(p)));

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, coach_id")
        .eq("id", user.id)
        .maybeSingle();

      // Automatically detects coaches/admins added from Admin Panel (staff_whitelist)
      let whitelistRole: UserRole = null;
      if (!isDirectAdmin && (userEmail || userPhone)) {
        const filters = [
          userEmail ? `email.eq.${userEmail}` : null,
          userPhone ? `phone.eq.+${userPhone}` : null,
        ].filter(Boolean);

        if (filters.length > 0) {
          const { data: w } = await supabase
            .from("staff_whitelist")
            .select("role")
            .or(filters.join(","))
            .maybeSingle();
          whitelistRole = (w?.role as UserRole) ?? null;
        }
      }

      const userRole: UserRole = isDirectAdmin
        ? "admin"
        : whitelistRole ?? ((profile?.role as UserRole) ?? "client");

      setRole(userRole);
      setCoachId(profile?.coach_id ?? (isDirectAdmin ? "KN-KAVYA" : null));

      if (userRole === "coach" || userRole === "admin") {
        const { data: plansData } = await supabase
          .from("plans")
          .select("*")
          .eq("is_active", true)
          .order("id", { ascending: true });
        setPlans((plansData as Plan[]) ?? []);
      }

      setLoading(false);
    };

    loadAccess();
  }, []);

  const handleCopyRecommendLink = async (slug: string) => {
    const refParam = coachId ? `&ref=${encodeURIComponent(coachId)}` : "";
    const url = `${window.location.origin}/checkout?plan=${encodeURIComponent(
      slug
    )}${refParam}`;
    await navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  if (loading) return null;

  // Normal visitors & clients: hide packages completely
  if (role !== "coach" && role !== "admin") {
    return (
      <section className="rounded-3xl border border-[#1B3B2B]/15 bg-white p-8 text-center shadow-sm">
        <span className="inline-block rounded-full bg-[#ED8053]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#ED8053]">
          Personalized Clinical Care
        </span>
        <h2 className="mt-3 text-2xl font-bold text-[#1B3B2B] sm:text-3xl">
          Packages Are Suggested by Your Coach
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#1B3B2B]/75">
          We don&apos;t believe in one-size-fits-all plans. After your 1-on-1
          clinical consultation and lab review, your assigned coach will
          recommend the exact 4+2 Month Package tailored to your body.
        </p>
        <div className="mt-6">
          <a
            href="#consultations"
            className="inline-flex items-center justify-center rounded-xl bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1B3B2B]/90"
          >
            Book a Consultation to Get Started →
          </a>
        </div>
      </section>
    );
  }

  // Coaches & Admins only
  return (
    <section className="space-y-6 rounded-3xl border border-[#668D2D]/30 bg-[#FAF8F5] p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#1B3B2B] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            {role === "admin" ? "Admin Access" : "Coach Portal"}
          </span>
          <h2 className="mt-2 text-2xl font-bold text-[#1B3B2B]">
            Recommend a Package to Your Client
          </h2>
        </div>

        {coachId && (
          <div className="rounded-xl border border-[#1B3B2B]/20 bg-white px-4 py-2 text-xs font-semibold text-[#1B3B2B]">
            Your Coach ID: <span className="font-mono">{coachId}</span>
          </div>
        )}
      </div>

      {/* Optional Single-Use Coupon Generator (Collapsed by default) */}
      <CoachCouponGenerator coachId={coachId || "KN-KAVYA"} />

      {/* Packages Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.slug}
            className="flex flex-col justify-between rounded-2xl border border-[#1B3B2B]/15 bg-white p-5"
          >
            <div>
              <h3 className="text-base font-bold text-[#1B3B2B]">
                {plan.name}
              </h3>
              <p className="mt-1 text-xl font-bold text-[#668D2D]">
                {formatMoney(getPlanInrPrice(plan), "INR")}
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleCopyRecommendLink(plan.slug)}
                className="w-full rounded-xl bg-[#1B3B2B] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1B3B2B]/90"
              >
                {copiedSlug === plan.slug
                  ? "✓ Link Copied!"
                  : "Copy Client Recommendation Link"}
              </button>
              <Link
                href={`/checkout?plan=${encodeURIComponent(plan.slug)}${
                  coachId ? `&ref=${encodeURIComponent(coachId)}` : ""
                }`}
                className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2 text-center text-xs font-semibold text-[#1B3B2B] hover:bg-[#FAF8F5]"
              >
                Open Checkout →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
