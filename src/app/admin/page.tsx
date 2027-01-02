'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  UserPlus,
  Users,
  IndianRupee,
  Globe,
  CheckCircle2,
  CreditCard,
  Sparkles,
  Trash2,
  MessageCircle,
  ExternalLink,
  Ticket,
  Copy,
  FilePlus2,
} from 'lucide-react';
import PendingUpiVerifications from '@/components/admin/PendingUpiVerifications';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'Primary Super Admin' | 'Co-Admin';
}

interface PartnerTeam {
  id: string;
  name: string;
  leadName: string;
  city: string;
  activeClients: number;
  commissionPercent: number;
  isVerified: boolean;
}

interface VipPassCode {
  code: string;
  used: boolean;
  createdAt: string;
}

const INITIAL_ADMINS: AdminUser[] = [
  {
    id: 'adm-1',
    name: 'Kavya Yadla',
    email: 'kavya.why@gmail.com',
    phone: '9553591993',
    role: 'Primary Super Admin',
  },
  {
    id: 'adm-2',
    name: 'Kavyasnutrition',
    email: 'kavyasnutrition@gmail.com',
    phone: '9553591993',
    role: 'Primary Super Admin',
  },
];

const INITIAL_PARTNERS: PartnerTeam[] = [
  {
    id: 'pt-1',
    name: 'Hyderabad Partner Team',
    leadName: 'Dr. Sneha Reddy',
    city: 'Hyderabad',
    activeClients: 24,
    commissionPercent: 15,
    isVerified: true,
  },
  {
    id: 'pt-2',
    name: 'Bengaluru Metabolic Studio',
    leadName: 'Anitha Krishnan',
    city: 'Bengaluru',
    activeClients: 8,
    commissionPercent: 15,
    isVerified: false,
  },
];

export default function SuperAdminVaultPage() {
  const [admins, setAdmins] = useState<AdminUser[]>(INITIAL_ADMINS);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');

  const [partners, setPartners] = useState<PartnerTeam[]>(INITIAL_PARTNERS);

  // 1-Time VIP Pass Codes for Old Paid Clients
  const [vipCodes, setVipCodes] = useState<VipPassCode[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Dual-Currency Razorpay Test Checkout State
  const [testCurrency, setTestCurrency] = useState<'INR' | 'USD' | 'EUR' | 'GBP'>('INR');
  const [testAmount, setTestAmount] = useState<number>(14999);
  const [testPackage, setTestPackage] = useState('Diabetes & Metabolic Remission');
  const [orderResult, setOrderResult] = useState<string | null>(null);
  const [creatingOrder, setCreatingOrder] = useState(false);

  useEffect(() => {
    const savedAdmins = localStorage.getItem('kh_admin_roster');
    if (savedAdmins) {
      const parsed: AdminUser[] = JSON.parse(savedAdmins);
      if (Array.isArray(parsed) && parsed.length > 0) {
        setAdmins(parsed);
      }
    }

    const savedVip = localStorage.getItem('kh_vip_codes');
    if (savedVip) {
      setVipCodes(JSON.parse(savedVip));
    }
  }, []);

  const persistAdmins = (next: AdminUser[]) => {
    setAdmins(next);
    localStorage.setItem('kh_admin_roster', JSON.stringify(next));
  };

  const handleAddCoAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName.trim() || (!newAdminEmail.trim() && !newAdminPhone.trim())) return;

    const next: AdminUser[] = [
      ...admins,
      {
        id: `adm-${Date.now()}`,
        name: newAdminName.trim(),
        email: newAdminEmail.trim().toLowerCase(),
        phone: newAdminPhone.trim(),
        role: 'Co-Admin',
      },
    ];
    persistAdmins(next);
    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPhone('');
  };

  const handleRemoveCoAdmin = (id: string) => {
    const next = admins.filter((a) => a.id !== id);
    persistAdmins(next);
  };

  const togglePartnerVerification = (id: string) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isVerified: !p.isVerified } : p))
    );
  };

  const generateVipPassCode = () => {
    const code = `KN-VIP-${Math.floor(1000 + Math.random() * 9000)}`;
    const next: VipPassCode[] = [
      { code, used: false, createdAt: new Date().toLocaleDateString('en-IN') },
      ...vipCodes,
    ];
    setVipCodes(next);
    localStorage.setItem('kh_vip_codes', JSON.stringify(next));
  };

  const copyVipCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  const removeVipCode = (code: string) => {
    const next = vipCodes.filter((v) => v.code !== code);
    setVipCodes(next);
    localStorage.setItem('kh_vip_codes', JSON.stringify(next));
  };

  const handleSendWhatsAppSummary = () => {
    const localRaw = localStorage.getItem('kh_pending_upi_orders');
    const orders: Array<{
      status: string;
      amount: number;
      referral_code?: string | null;
    }> = localRaw ? JSON.parse(localRaw) : [];

    const paidOrders = orders.filter((o) => o.status === 'paid');
    const totalRevenue = paidOrders.reduce((s, o) => s + Number(o.amount || 0), 0);
    const coachPayouts = paidOrders
      .filter((o) => (o.referral_code || '').startsWith('KN-COACH-'))
      .reduce((s, o) => s + Number(o.amount || 0) * 0.15, 0);
    const clientRewards = paidOrders
      .filter((o) => (o.referral_code || '').startsWith('KN-CL-'))
      .reduce((s, o) => s + Number(o.amount || 0) * 0.05, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending_verification').length;
    const unusedVip = vipCodes.filter((v) => !v.used).length;

    const msg = encodeURIComponent(
      `*Kavyasnutrition Daily Admin Report*\n` +
        `• Total Paid Subscribers: ${paidOrders.length}\n` +
        `• Total Revenue: ₹${totalRevenue.toLocaleString('en-IN')}\n` +
        `• Coach Commissions (15%): ₹${coachPayouts.toFixed(0)}\n` +
        `• Client Referral Rewards (5%): ₹${clientRewards.toFixed(0)}\n` +
        `• Pending UPI Verifications: ${pendingCount}\n` +
        `• Active Unused VIP Codes: ${unusedVip}`
    );
    window.open(`https://wa.me/919553591993?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const handleTestRazorpayOrder = async () => {
    setCreatingOrder(true);
    setOrderResult(null);

    try {
      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: testAmount,
          currency: testCurrency,
          packageTitle: testPackage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order creation failed');
      setOrderResult(
        `Order ${data.orderId} created (${data.currency} ${testAmount}) · Mode: ${data.mode.toUpperCase()}`
      );
    } catch (err) {
      setOrderResult(err instanceof Error ? err.message : 'Unable to create test order.');
    } finally {
      setCreatingOrder(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ED8053]/15 px-3 py-1 text-xs font-semibold text-[#D96A3D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Super Admin Vault
          </span>
          <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B] sm:text-4xl">
            Platform Control Center
          </h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Master administration for Super Admins, Co-Admins (Gmail/Phone), VIP Pass Codes,
            UPI Verifications, referral payouts, and dual-currency billing.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/content"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ED8053] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1B3B2B]"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>Manage Content (CMS)</span>
          </Link>
          <button
            type="button"
            onClick={handleSendWhatsAppSummary}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1B3B2B]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Send Paid Summary to WhatsApp</span>
          </button>
          <Link
            href="/checkout?package=clinical-consultation-999&currency=INR"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/15 bg-white px-4 py-2 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#ED8053]"
          >
            <CreditCard className="h-3.5 w-3.5 text-[#ED8053]" />
            <span>Preview Checkout</span>
          </Link>
          <Link
            href="/plans"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#27533D]"
          >
            <span>Packages</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Revenue KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Monthly Revenue (INR)', value: '₹4,82,500', icon: IndianRupee, color: 'text-[#1B3B2B]' },
          { label: 'Global Revenue (USD/EUR)', value: '$3,420', icon: Globe, color: 'text-[#668D2D]' },
          { label: 'Active Partner Teams', value: String(partners.filter((p) => p.isVerified).length), icon: Users, color: 'text-[#ED8053]' },
          { label: 'Super Admins', value: String(admins.length), icon: ShieldCheck, color: 'text-[#1B3B2B]' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="wellness-card flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-[#1B3B2B]/65">{kpi.label}</p>
                <p className={`mt-1 font-editorial text-2xl font-bold ${kpi.color}`}>
                  {kpi.value}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#1B3B2B]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Pending UPI Verifications Queue */}
      <PendingUpiVerifications />

      {/* 1-Time VIP Pass Code Generator (For Old Paid Clients) */}
      <section className="wellness-card p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-editorial text-xl font-bold text-[#1B3B2B] flex items-center gap-2">
              <Ticket className="h-5 w-5 text-[#ED8053]" />
              1-Time VIP Pass Codes (Old Paid Clients)
            </h2>
            <p className="text-xs text-[#1B3B2B]/65">
              Generate a unique one-time code so existing paid clients unlock all premium features
              free without paying again.
            </p>
          </div>
          <button
            type="button"
            onClick={generateVipPassCode}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#ED8053] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D96A3D]"
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>Generate 1-Time VIP Code</span>
          </button>
        </div>

        {vipCodes.length > 0 && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {vipCodes.map((item) => (
              <div
                key={item.code}
                className="flex items-center justify-between rounded-xl border border-[#1B3B2B]/10 bg-[#FAF8F5] px-3.5 py-2.5"
              >
                <div>
                  <p
                    className={`text-sm font-bold tracking-wide ${
                      item.used ? 'line-through text-[#1B3B2B]/40' : 'text-[#1B3B2B]'
                    }`}
                  >
                    {item.code}
                  </p>
                  <p className="text-[10px] text-[#1B3B2B]/55">
                    {item.used ? 'Used' : 'Unused · Ready'} · {item.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {!item.used && (
                    <button
                      type="button"
                      onClick={() => copyVipCode(item.code)}
                      className="rounded-lg p-1.5 text-[#1B3B2B]/60 hover:bg-white hover:text-[#668D2D]"
                      title="Copy code"
                    >
                      {copiedCode === item.code ? (
                        <CheckCircle2 className="h-4 w-4 text-[#668D2D]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeVipCode(item.code)}
                    className="rounded-lg p-1.5 text-[#1B3B2B]/40 hover:bg-white hover:text-[#ED8053]"
                    title="Delete code"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Main Grid: Super Admins + Partner Team Approvals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Manage Super Admins & Co-Admins (Email or Phone) */}
        <div className="wellness-card p-6 lg:col-span-6 space-y-5">
          <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
            Super Admins &amp; Co-Admins
          </h2>

          <div className="space-y-2.5">
            {admins.map((admin) => (
              <div
                key={admin.id}
                className="flex items-center justify-between rounded-2xl bg-[#FAF8F5] px-4 py-3 border border-[#1B3B2B]/10"
              >
                <div>
                  <p className="text-sm font-bold text-[#1B3B2B]">{admin.name}</p>
                  <p className="text-xs text-[#1B3B2B]/65">
                    {admin.email || '—'}
                    {admin.phone ? ` · ${admin.phone}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      admin.role === 'Primary Super Admin'
                        ? 'bg-[#1B3B2B] text-white'
                        : 'bg-[#668D2D]/15 text-[#668D2D]'
                    }`}
                  >
                    {admin.role}
                  </span>
                  {admin.role === 'Co-Admin' && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCoAdmin(admin.id)}
                      aria-label="Remove Co-Admin"
                      className="p-1.5 text-[#1B3B2B]/40 hover:text-[#ED8053]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddCoAdmin} className="space-y-3 border-t border-[#1B3B2B]/10 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B]/65 flex items-center gap-1.5">
              <UserPlus className="h-3.5 w-3.5 text-[#ED8053]" /> Add New Co-Admin (Gmail or Phone)
            </p>
            <input
              required
              type="text"
              value={newAdminName}
              onChange={(e) => setNewAdminName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="email"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="email@gmail.com"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
              />
              <input
                type="tel"
                value={newAdminPhone}
                onChange={(e) => setNewAdminPhone(e.target.value)}
                placeholder="Phone (+91…)"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#1B3B2B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#27533D]"
            >
              Grant Co-Admin Access
            </button>
          </form>
        </div>

        {/* Right: Partner Team Verification */}
        <div className="wellness-card p-6 lg:col-span-6 space-y-5">
          <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
            Parallel Partner Team Approvals
          </h2>

          <div className="space-y-3">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col gap-3 rounded-2xl bg-[#FAF8F5] p-4 border border-[#1B3B2B]/10 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-[#1B3B2B]">{partner.name}</p>
                  <p className="text-xs text-[#1B3B2B]/65">
                    Lead: {partner.leadName} · {partner.city} · {partner.activeClients} clients
                  </p>
                  <p className="text-[11px] font-semibold text-[#668D2D]">
                    Platform Commission: {partner.commissionPercent}%
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => togglePartnerVerification(partner.id)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    partner.isVerified
                      ? 'bg-[#668D2D] text-white hover:bg-[#1B3B2B]'
                      : 'bg-[#ED8053] text-white hover:bg-[#D96A3D]'
                  }`}
                >
                  {partner.isVerified ? 'Verified ✓' : 'Approve Team'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Global Razorpay Dual-Currency Checkout Tester */}
      <section className="rounded-[1.75rem] bg-[#1B3B2B] p-6 text-white shadow-lg sm:p-8 space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#ED8053]">
              <CreditCard className="h-3.5 w-3.5" />
              Dual-Currency Billing Engine
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-bold">
              Razorpay Checkout (INR ₹ + USD / EUR / GBP)
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-[#ED8053]" />
            API: /api/razorpay/create-order
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-white/70">
              Package Name
            </label>
            <input
              type="text"
              value={testPackage}
              onChange={(e) => setTestPackage(e.target.value)}
              className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ED8053]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-white/70">
              Currency
            </label>
            <select
              value={testCurrency}
              onChange={(e) =>
                setTestCurrency(e.target.value as 'INR' | 'USD' | 'EUR' | 'GBP')
              }
              className="w-full rounded-xl border border-white/20 bg-[#27533D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ED8053]"
            >
              <option value="INR">INR (₹ India)</option>
              <option value="USD">USD ($ Global)</option>
              <option value="EUR">EUR (€ Europe)</option>
              <option value="GBP">GBP (£ UK)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-white/70">
              Amount
            </label>
            <input
              type="number"
              min={1}
              value={testAmount}
              onChange={(e) => setTestAmount(Number(e.target.value))}
              className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ED8053]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={creatingOrder}
            onClick={handleTestRazorpayOrder}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#D96A3D] disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            <span>{creatingOrder ? 'Creating Order…' : 'Create Test Razorpay Order'}</span>
          </button>

          {orderResult && (
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#A7D36B]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{orderResult}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
