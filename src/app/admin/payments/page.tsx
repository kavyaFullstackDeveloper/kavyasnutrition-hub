
"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatMoney } from "@/lib/pricing";

interface PaymentOrder {
  id: string;
  plan_name: string;
  customer_name: string;
  whatsapp_number: string;
  currency: string;
  final_amount: number;
  coupon_code: string | null;
  referral_code: string | null;
  utr_reference: string;
  status: "pending_verification" | "approved" | "rejected";
  created_at: string;
}

interface CommissionRow {
  id: string;
  order_id: string;
  beneficiary_coach_id: string | null;
  referral_code: string | null;
  commission_type: "coach_commission" | "client_referral";
  amount_inr: number;
  status: "pending" | "paid";
  notes: string | null;
}

export default function AdminPaymentsPage() {
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [commissions, setCommissions] = useState<CommissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    const [{ data: ordData }, { data: comData }] = await Promise.all([
      supabase
        .from("payment_orders")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("commissions")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    setOrders((ordData as PaymentOrder[]) ?? []);
    setCommissions((comData as CommissionRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerify = async (
    orderId: string,
    action: "approved" | "rejected"
  ) => {
    setBusyId(orderId);
    const res = await fetch("/api/admin/verify-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, action }),
    });
    if (res.ok) await loadData();
    setBusyId(null);
  };

  const handleMarkPaid = async (commissionId: string) => {
    const supabase = createClient();
    if (!supabase) return;
    await supabase
      .from("commissions")
      .update({ status: "paid" })
      .eq("id", commissionId);
    await loadData();
  };

  const pendingTotal = commissions
    .filter((c) => c.status === "pending")
    .reduce((sum, c) => sum + Number(c.amount_inr || 0), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div>
        <span className="inline-block rounded-full bg-[#1B3B2B] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
          Admin Console
        </span>
        <h1 className="mt-2 text-2xl font-bold text-[#1B3B2B] sm:text-3xl">
          Payment Verification &amp; Coach Payout Ledger
        </h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#1B3B2B]/70">Loading records...</p>
      ) : (
        <>
          {/* Orders Table */}
          <section className="rounded-3xl border border-[#1B3B2B]/15 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-[#1B3B2B]">
              Payment Orders ({orders.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#1B3B2B]/10 text-[#1B3B2B]/60">
                  <tr>
                    <th className="py-2 pr-3">Client</th>
                    <th className="py-2 pr-3">Plan</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 pr-3">UTR / Ref</th>
                    <th className="py-2 pr-3">Coupon / Coach</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B3B2B]/10">
                  {orders.map((ord) => {
                    const waLink = `https://wa.me/${ord.whatsapp_number.replace(
                      /\D/g,
                      ""
                    )}?text=${encodeURIComponent(
                      `Hi ${ord.customer_name}! Your payment for *${ord.plan_name}* is verified and your access on Kavyasnutrition Hub is now active.`
                    )}`;
                    return (
                      <tr key={ord.id}>
                        <td className="py-3 pr-3 font-semibold text-[#1B3B2B]">
                          {ord.customer_name}
                        </td>
                        <td className="py-3 pr-3">{ord.plan_name}</td>
                        <td className="py-3 pr-3 font-bold">
                          {formatMoney(ord.final_amount, ord.currency)}
                        </td>
                        <td className="py-3 pr-3 font-mono">
                          {ord.utr_reference}
                        </td>
                        <td className="py-3 pr-3">
                          {ord.coupon_code && (
                            <span className="mr-1 rounded bg-[#ED8053]/15 px-1.5 py-0.5 font-mono text-[10px]">
                              {ord.coupon_code}
                            </span>
                          )}
                          {ord.referral_code && (
                            <span className="rounded bg-[#668D2D]/15 px-1.5 py-0.5 font-mono text-[10px]">
                              {ord.referral_code}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-3 font-semibold uppercase">
                          {ord.status}
                        </td>
                        <td className="py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {ord.status === "pending_verification" && (
                              <>
                                <button
                                  disabled={busyId === ord.id}
                                  onClick={() =>
                                    handleVerify(ord.id, "approved")
                                  }
                                  className="rounded-lg bg-[#668D2D] px-2.5 py-1 font-semibold text-white"
                                >
                                  Approve
                                </button>
                                <button
                                  disabled={busyId === ord.id}
                                  onClick={() =>
                                    handleVerify(ord.id, "rejected")
                                  }
                                  className="rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {ord.status === "approved" && (
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg bg-[#1B3B2B] px-2.5 py-1 font-semibold text-white"
                              >
                                WhatsApp Welcome
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Fair Payout Ledger */}
          <section className="rounded-3xl border border-[#1B3B2B]/15 bg-[#FAF8F5] p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#1B3B2B]">
                Coach &amp; Referral Payout Ledger
              </h2>
              <span className="rounded-full bg-[#ED8053]/15 px-3 py-1 text-xs font-bold text-[#ED8053]">
                Total Pending: ₹{pendingTotal}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#1B3B2B]/10 text-[#1B3B2B]/60">
                  <tr>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Coach / Ref ID</th>
                    <th className="py-2 pr-3">Amount (INR)</th>
                    <th className="py-2 pr-3">Notes</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B3B2B]/10">
                  {commissions.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-3 font-semibold">
                        {c.commission_type}
                      </td>
                      <td className="py-2.5 pr-3 font-mono">
                        {c.beneficiary_coach_id || c.referral_code || "-"}
                      </td>
                      <td className="py-2.5 pr-3 font-bold">₹{c.amount_inr}</td>
                      <td className="py-2.5 pr-3">{c.notes}</td>
                      <td className="py-2.5 pr-3 uppercase">{c.status}</td>
                      <td className="py-2.5">
                        {c.status === "pending" && (
                          <button
                            onClick={() => handleMarkPaid(c.id)}
                            className="rounded-lg bg-[#1B3B2B] px-2.5 py-1 font-semibold text-white"
                          >
                            Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
