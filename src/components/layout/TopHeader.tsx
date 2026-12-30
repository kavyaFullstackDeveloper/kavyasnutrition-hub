'use client';
import LanguageSwitcher from '@/components/layout/LanguageSwitcher';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  CalendarCheck,
  Dumbbell,
  ShieldCheck,
  Leaf,
  LogIn,
  LogOut,
  UserCircle2,
  ChevronDown,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isSuperAdmin, isNutritionist } from '@/lib/auth/roles';

const DESKTOP_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/tracker', label: 'Tracker' },
  { href: '/plans', label: 'Plans' },
  { href: '/learn', label: 'Learn' },
  { href: '/about', label: 'About' },
];

export default function TopHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  const [canSeeCoach, setCanSeeCoach] = useState(false);
  const [canSeeAdmin, setCanSeeAdmin] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadRole() {
      if (!supabase) {
        if (active) {
          setUserName(null);
          setUserEmail(null);
          setUserAvatar(null);
          setCanSeeAdmin(false);
          setCanSeeCoach(false);
        }
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setUserName(null);
        setUserEmail(null);
        setUserAvatar(null);
        setCanSeeAdmin(false);
        setCanSeeCoach(false);
        return;
      }

      const email = (user.email || '').toLowerCase().trim();
      const supaName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        email.split('@')[0] ||
        'Account';
      const supaAvatar =
        user.user_metadata?.avatar_url || user.user_metadata?.picture || null;

      localStorage.setItem('kh_user_name', supaName);
      if (email) localStorage.setItem('kh_user_email', email);
      if (supaAvatar) localStorage.setItem('kh_user_avatar', supaAvatar);

      const { data: profile } = await supabase
        .from('profiles')
        .select('role, is_super_admin')
        .eq('id', user.id)
        .maybeSingle();

      if (!active) return;

      const role = profile?.role ?? null;
      const adminAllowed =
        isSuperAdmin(email, role) || profile?.is_super_admin === true;
      const coachAllowed = adminAllowed || isNutritionist(role, email);

      setUserName(supaName);
      setUserEmail(email);
      setUserAvatar(supaAvatar);
      setCanSeeAdmin(adminAllowed);
      setCanSeeCoach(coachAllowed);
    }

    loadRole();

    const onAuthChange = () => loadRole();
    window.addEventListener('kh-auth-changed', onAuthChange);

    const sub = supabase?.auth.onAuthStateChange(() => {
      loadRole();
    });

    return () => {
      active = false;
      window.removeEventListener('kh-auth-changed', onAuthChange);
      sub?.data?.subscription?.unsubscribe();
    };
  }, [pathname]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase?.auth.signOut();
    localStorage.removeItem('kh_user_name');
    localStorage.removeItem('kh_user_email');
    localStorage.removeItem('kh_user_avatar');
    setUserName(null);
    setUserEmail(null);
    setUserAvatar(null);
    setCanSeeAdmin(false);
    setCanSeeCoach(false);
    setMenuOpen(false);
    window.dispatchEvent(new Event('kh-auth-changed'));
    router.push('/');
    router.refresh();
  };

  const firstName = userName ? userName.trim().split(' ')[0] : '';
  const isFitnessActive = pathname.startsWith('/fitness');
  const isProfileActive = pathname.startsWith('/profile');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1B3B2B]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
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

        {/* Right Actions */}
        <div className="flex items-center gap-2">
           <LanguageSwitcher />
          {canSeeCoach && (
            <Link
              href="/coach"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#668D2D] hover:text-[#668D2D]"
            >
              <Leaf className="h-3.5 w-3.5 text-[#668D2D]" />
              <span>Coach</span>
            </Link>
          )}

          {canSeeAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#ED8053]/40 bg-[#ED8053]/10 px-3 py-1.5 text-xs font-semibold text-[#D96A3D] transition hover:bg-[#ED8053] hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          )}

          {userName ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-semibold transition ${
                  isProfileActive || menuOpen
                    ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                    : 'border-[#1B3B2B]/15 bg-[#FAF8F5] text-[#1B3B2B] hover:border-[#668D2D]'
                }`}
              >
                <span className="relative">
                  {userAvatar ? (
                    <img
                      src={userAvatar}
                      alt={userName}
                      className="h-7 w-7 rounded-full object-cover border border-[#668D2D]/40"
                    />
                  ) : (
                    <UserCircle2 className="h-7 w-7 text-[#668D2D]" />
                  )}
                  <span
                    title="Signed In"
                    className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#668D2D]"
                  />
                </span>
                <span className="max-w-[140px] truncate">
                  Welcome, {firstName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#1B3B2B]/10 bg-white p-2 shadow-lg">
                  <div className="border-b border-[#1B3B2B]/10 px-3 py-2">
                    <p className="text-xs font-bold text-[#1B3B2B] truncate">
                      {userName}
                    </p>
                    {userEmail && (
                      <p className="text-[11px] text-[#1B3B2B]/60 truncate">
                        {userEmail}
                      </p>
                    )}
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#668D2D]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#668D2D]" />
                      Signed In
                    </span>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#1B3B2B] hover:bg-[#FAF8F5]"
                  >
                    <UserCircle2 className="h-4 w-4 text-[#668D2D]" />
                    <span>My Profile</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B3B2B] transition hover:bg-[#FAF8F5]"
            >
              <LogIn className="h-3.5 w-3.5 text-[#668D2D]" />
              <span>Sign In</span>
            </Link>
          )}

          <Link
            href="/#consultations"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#ED8053] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#D96A3D]"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Book Call</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
