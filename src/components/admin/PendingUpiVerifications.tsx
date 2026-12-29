
'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Clock,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export interface PendingOrderRow {
  id: string;
  client_name: string;
  client_phone?: string | null;
  client_email?: string | null;
  package_title: string;
  plan_type?: 'app_subscription' | 'clinical_package';
  amount: number;
  currency: string;
  referral_code?: string | null;
  utr_number?: string | null;
  screenshot_url?: string | null;
  status: string;
  created_at?: string;
}

const DEFAULT_COMMISSION_RATE = 0.1; // 10% referral commission

export default function PendingUpiVerifications() {
  const [orders, setOrders] = useState<PendingOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchPendingOrders = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      let remoteOrders: PendingOrderRow[] = [];

      if (supabase) {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('status', 'pending_verification')
          .order('created_at', { ascending: false });

        if (!error && data) {
          remoteOrders = data as PendingOrderRow[];
        }
      }

      const localRaw = localStorage.getItem('kh_pending_upi_orders');
      const localOrders: PendingOrderRow[] = localRaw
        ? JSON.parse(localRaw).filter(
            (o: PendingOrderRow) => o.status === 'pending_verification'
          )
        : [];

      const merged = [...remoteOrders];
      localOrders.forEach((loc) => {
        if (!merged.some((r) => r.utr_number && r.utr_number === loc.utr_number)) {
          merged.push(loc);
        }
      });

      setOrders(merged);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingOrders();
  }, []);

  const handleVerifyAndUnlock = async (order: PendingOrderRow) => {
    setVerifyingId(order.id);
    setStatusMessage(null);

    try {
      const supabase = createClient();
      const commissionAmount = order.referral_code
        ? Number((order.amount * DEFAULT_COMMISSION_RATE).toFixed(2))
        : 0;

      if (supabase && !order.id.startsWith('ord-')) {
        await supabase
          .from('orders')
          .update({
            status: 'paid',
            verified_at: new Date().toISOString(),
          })
          .eq('id', order.id);

        if (order.referral_code) {
          await supabase.from('referral_commissions').insert({
            order_id: order.id,
            referral_code: order.referral_code,
            order_amount: order.amount,
            currency: order.currency,
            commission_amount: commissionAmount,
            commission_rate: DEFAULT_COMMISSION_RATE,
            status: 'approved',
          });
        }
      }

      // Remove from local pending cache & activate tier flags for testing
      const localRaw = localStorage.getItem('kh_pending_upi_orders');
      if (localRaw) {
        const updatedLocal = JSON.parse(localRaw).map((o: PendingOrderRow) =>
          o.id === order.id ? { ...o, status: 'paid' } : o
        );
        localStorage.setItem('kh_pending_upi_orders', JSON.stringify(updatedLocal));
      }

      localStorage.setItem(
        'kh_subscription_tier',
        order.plan_type || 'clinical_package'
      );
      localStorage.setItem('kh_active_plan', order.package_title);

      setOrders((prev) => prev.filter((item) => item.id !== order.id));
      setStatusMessage(
        `Verified ${order.client_name}'s payment (${order.package_title}). Subscription unlocked${
          order.referral_code
            ? ` & ${order.currency} ${commissionAmount} commission logged for ${order.referral_code}.`
            : '.'
        }`
      );
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="wellness-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B3B2B]/10 bg-[#FAF8F5] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ED8053]/15 text-[#ED8053]">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-editorial text-lg font-bold text-[#1B3B2B]">
              Pending UPI Verifications
            </h2>
            <p className="text-[11px] text-[#1B3B2B]/65">
              Super Admin Vault · Verify 12-digit UTR &amp; unlock client subscriptions
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchPendingOrders}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#668D2D]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {statusMessage && (
        <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-[#668D2D]/30 bg-[#668D2D]/10 px-4 py-2.5 text-xs font-semibold text-[#1B3B2B]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#668D2D]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#1B3B2B]/60">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading pending UPI orders…</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="py-12 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-[#668D2D]/50" />
          <p className="mt-2 text-sm font-semibold text-[#1B3B2B]">
            All caught up! Zero pending UPI verifications.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-[#1B3B2B]/10 bg-white text-[10px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
              <tr>
                <th className="px-6 py-3">Client Name</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Referral Code</th>
                <th className="px-4 py-3">UTR Number</th>
                <th className="px-4 py-3">Screenshot</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B3B2B]/5">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF8F5]/70">
                  <td className="px-6 py-4">
                    <p className="font-bold text-[#1B3B2B]">{order.client_name}</p>
                    <p className="text-[11px] text-[#1B3B2B]/60">
                      {order.client_phone || order.client_email || '—'}
                    </p>
                  </td>
                  <td className="px-4 py-4 font-medium text-[#1B3B2B]">
                    {order.package_title}
                  </td>
                  <td className="px-4 py-4 font-bold text-[#1B3B2B]">
                    {order.currency} {order.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-4">
                    {order.referral_code ? (
                      <span className="rounded-full bg-[#668D2D]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#668D2D]">
                        {order.referral_code}
                      </span>
                    ) : (
                      <span className="text-[#1B3B2B]/40">Direct</span>
                    )}
                  </td>
                  <td className="px-4 py-4 font-mono font-semibold text-[#1B3B2B]">
                    {order.utr_number || 'Global Request'}
                  </td>
                  <td className="px-4 py-4">
                    {order.screenshot_url ? (
                      <a
                        href={order.screenshot_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#ED8053] hover:underline"
                      >
                        <span>View</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-[#1B3B2B]/40">None</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      disabled={verifyingId === order.id}
                      onClick={() => handleVerifyAndUnlock(order)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-[#668D2D] disabled:opacity-50"
                    >
                      {verifyingId === order.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>Verify &amp; Unlock Package</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
