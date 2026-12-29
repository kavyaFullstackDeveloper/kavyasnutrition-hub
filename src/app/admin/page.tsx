
'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';

interface AdminUser {
  id: string;
  name: string;
  email: string;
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

const INITIAL_ADMINS: AdminUser[] = [
  {
    id: 'adm-1',
    name: 'Kavya Yadla',
    email: 'kavyasnutrition@gmail.com',
    role: 'Primary Super Admin',
  },
  {
    id: 'adm-2',
    name: 'Dr. Kishore',
    email: 'drkishore@kavyasnutrition.com',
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

  const [partners, setPartners] = useState<PartnerTeam[]>(INITIAL_PARTNERS);

  // Dual-Currency Razorpay Test Checkout State
  const [testCurrency, setTestCurrency] = useState<'INR' | 'USD' | 'EUR' | 'GBP'>('INR');
  const [testAmount, setTestAmount] = useState<number>(14999);
  const [testPackage, setTestPackage] = useState('Diabetes & Metabolic Remission');
  const [orderResult, setOrderResult] = useState<string | null>(null);
  const [creatingOrder, setCreatingOrder] = useState(false);

  const handleAddCoAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName.trim() || !newAdminEmail.trim()) return;

    setAdmins((prev) => [
      ...prev,
      {
        id: `adm-${Date.now()}`,
        name: newAdminName.trim(),
        email: newAdminEmail.trim(),
        role: 'Co-Admin',
      },
    ]);
    setNewAdminName('');
    setNewAdminEmail('');
  };

  const handleRemoveCoAdmin = (id: string) => {
    setAdmins((prev) => prev.filter((a) => a.id !== id));
  };

  const togglePartnerVerification = (id: string) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isVerified: !p.isVerified } : p))
    );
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ED8053]/15 px-3 py-1 text-xs font-semibold text-[#D96A3D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Super Admin Vault
          </span>
          <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B] sm:text-4xl">
            Platform Control Center
          </h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Master administration for Kavya Yadla, Dr. Kishore, Co-Admins, parallel partner
            teams, and global Razorpay dual-currency billing.
          </p>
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

      {/* Main Grid: Super Admins + Partner Team Approvals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Manage Super Admins & Co-Admins */}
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
                  <p className="text-xs text-[#1B3B2B]/65">{admin.email}</p>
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
              <UserPlus className="h-3.5 w-3.5 text-[#ED8053]" /> Add New Co-Admin
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                type="text"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
              />
              <input
                required
                type="email"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="email@kavyasnutrition.com"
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
