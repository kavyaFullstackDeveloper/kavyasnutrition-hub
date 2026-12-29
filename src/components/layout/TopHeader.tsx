'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { CalendarCheck, Dumbbell, ShieldCheck, Stethoscope } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isSuperAdmin, isNutritionist } from '@/lib/auth/roles';

const DESKTOP_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/tracker', label: 'Tracker' },
  { href: '/plans', label: 'Plans' },
  { href: '/learn', label: 'Learn' },
  { href: '/about', label: 'About' },
  { href: '/profile', label: 'Profile' },
];

export default function TopHeader() {
  const pathname = usePathname();
  const [canSeeCoach, setCanSeeCoach] = useState(false);
  const [canSeeAdmin, setCanSeeAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadRole() {
      // 1. Check local Admin session first (works for kavyasnutrition@gmail.com / kavya.why@gmail.com / 9553591993)
      const localEmail = (localStorage.getItem('kh_user_email') || '').toLowerCase();
      const localPhone = (localStorage.getItem('kh_user_phone') || '').replace(/\D/g, '');
      const localTier = localStorage.getItem('kh_subscription_tier');

      const defaultAdmins = ['kavya.why@gmail.com', 'kavyasnutrition@gmail.com'];
      const savedAdminsRaw = localStorage.getItem('kh_admin_roster');
      const savedAdmins: Array<{ email?: string; phone?: string }> = savedAdminsRaw
        ? JSON.parse(savedAdminsRaw)
        : [];
      const dynamicEmails = savedAdmins
        .map((a) => (a.email || '').toLowerCase())
        .filter(Boolean);
      const dynamicPhones = savedAdmins
        .map((a) => (a.phone || '').replace(/\D/g, ''))
        .filter(Boolean);

      const isLocalAdmin =
        localTier === 'admin' ||
        (localEmail && [...defaultAdmins, ...dynamicEmails].includes(localEmail)) ||
        (localPhone &&
          ['9553591993', ...dynamicPhones].some((p) =>
            localPhone.endsWith(p.slice(-10))
          ));

      if (isLocalAdmin) {
        if (active) {
          setCanSeeAdmin(true);
          setCanSeeCoach(true);
        }
        return;
      }

      // 2. Fallback: Supabase Auth check
      const supabase = createClient();
      if (!supabase) return;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (active) {
          setCanSeeCoach(false);
          setCanSeeAdmin(false);
        }
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      const role = profile?.role ?? null;
      const email = user.email ?? null;

      if (active) {
        setCanSeeAdmin(isSuperAdmin(email, role));
        setCanSeeCoach(isNutritionist(role, email));
      }
    }

    loadRole();
    return () => {
      active = false;
    };
  }, [pathname]);

  const isFitnessActive = pathname.startsWith('/fitness');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1B3B2B]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[#1B3B2B]/10 bg-[#FAF8F5] shadow-sm">
            <Image
              src="/assets/brand/logo.png"
              alt="Kavyasnutrition Hub Logo"
              fill
              sizes="40px"
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-editorial text-lg font-bold tracking-tight text-[#1B3B2B]">
              Kavyasnutrition
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#668D2D]">
              Clinical Wellness Hub
            </span>
          </div>
        </Link>

        {/* Desktop Primary Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {DESKTOP_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1B3B2B] text-white'
                    : 'text-[#1B3B2B]/80 hover:bg-[#FAF8F5] hover:text-[#1B3B2B]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* Iconic Fitness Adda Pill */}
          <Link
            href="/fitness"
            className={`ml-1 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all ${
              isFitnessActive
                ? 'bg-[#ED8053] text-white shadow-sm'
                : 'border border-[#ED8053]/30 bg-[#ED8053]/10 text-[#D96A3D] hover:bg-[#ED8053] hover:text-white'
            }`}
          >
            <Dumbbell className="h-3.5 w-3.5" />
            <span>Fitness Adda</span>
          </Link>
        </nav>

        {/* Right Actions: STRICTLY Role-Gated Coach & Admin + Book CTA */}
        <div className="flex items-center gap-2">
          {canSeeCoach && (
            <Link
              href="/coach"
              title="Nutritionist Panel"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#668D2D] hover:text-[#668D2D]"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Coach</span>
            </Link>
          )}

          {canSeeAdmin && (
            <Link
              href="/admin"
              title="Owner Admin Vault"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#ED8053] hover:text-[#ED8053]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          )}

          <Link
            href="/#consultations"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ED8053] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#D96A3D]"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Book Call</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
