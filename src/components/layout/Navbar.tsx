
'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  BookOpen,
  Utensils,
  Dumbbell,
  Menu,
  X,
  LayoutDashboard,
  User,
} from 'lucide-react';

interface NavbarProps {
  userRole?: 'admin' | 'coach' | 'client' | null;
  userEmail?: string | null;
}

export default function Navbar({ userRole = null, userEmail = null }: NavbarProps) {
  const pathname = usePathname();
  const [learnOpen, setLearnOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const learnRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);

  const isStaff = userRole === 'admin' || userRole === 'coach';

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (learnRef.current && !learnRef.current.contains(e.target as Node)) {
        setLearnOpen(false);
      }
      if (workspaceRef.current && !workspaceRef.current.contains(e.target as Node)) {
        setWorkspaceOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (href: string) => pathname === href;
  const isLearnActive =
    pathname.startsWith('/learn') ||
    pathname.startsWith('/recipes') ||
    pathname.startsWith('/fitness');

  return (
    <header className="sticky top-0 z-50 border-b border-[#1B3B2B]/10 bg-[#FAF8F5]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-[#1B3B2B]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B3B2B] text-sm font-extrabold text-[#FAF8F5]">
            KN
          </span>
          <span className="text-lg">
            Kavyas<span className="text-[#ED8053]">nutrition</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/"
            className={`text-sm font-medium transition ${
              isActive('/') ? 'text-[#ED8053]' : 'text-[#1B3B2B] hover:text-[#ED8053]'
            }`}
          >
            Home
          </Link>

          {/* Grouped Learn Dropdown */}
          <div className="relative" ref={learnRef}>
            <button
              type="button"
              onClick={() => setLearnOpen((prev) => !prev)}
              className={`flex items-center gap-1 text-sm font-medium transition ${
                isLearnActive ? 'text-[#ED8053]' : 'text-[#1B3B2B] hover:text-[#ED8053]'
              }`}
            >
              Learn
              <ChevronDown className={`h-4 w-4 transition ${learnOpen ? 'rotate-180' : ''}`} />
            </button>

            {learnOpen && (
              <div className="absolute left-0 mt-3 w-64 rounded-2xl border border-[#1B3B2B]/10 bg-white p-2 shadow-lg">
                <Link
                  href="/learn"
                  onClick={() => setLearnOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-3 hover:bg-[#FAF8F5]"
                >
                  <BookOpen className="mt-0.5 h-4 w-4 text-[#1B3B2B]" />
                  <div>
                    <p className="text-sm font-semibold text-[#1B3B2B]">Health & Nutrition</p>
                    <p className="text-xs text-[#1B3B2B]/65">Clinical guides & PDFs</p>
                  </div>
                </Link>

                <Link
                  href="/recipes"
                  onClick={() => setLearnOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-3 hover:bg-[#FAF8F5]"
                >
                  <Utensils className="mt-0.5 h-4 w-4 text-[#668D2D]" />
                  <div>
                    <p className="text-sm font-semibold text-[#1B3B2B]">Healthy Recipes</p>
                    <p className="text-xs text-[#1B3B2B]/65">South Indian macros & steps</p>
                  </div>
                </Link>

                <Link
                  href="/fitness"
                  onClick={() => setLearnOpen(false)}
                  className="flex items-start gap-3 rounded-xl p-3 hover:bg-[#FAF8F5]"
                >
                  <Dumbbell className="mt-0.5 h-4 w-4 text-[#ED8053]" />
                  <div>
                    <p className="text-sm font-semibold text-[#1B3B2B]">Fitness Studio</p>
                    <p className="text-xs text-[#1B3B2B]/65">Looping exercise demos</p>
                  </div>
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/tracker"
            className={`text-sm font-medium transition ${
              isActive('/tracker') ? 'text-[#ED8053]' : 'text-[#1B3B2B] hover:text-[#ED8053]'
            }`}
          >
            Tracker
          </Link>

          <Link
            href="/plans"
            className={`text-sm font-medium transition ${
              isActive('/plans') ? 'text-[#ED8053]' : 'text-[#1B3B2B] hover:text-[#ED8053]'
            }`}
          >
            Plans
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isStaff && (
            <div className="relative" ref={workspaceRef}>
              <button
                type="button"
                onClick={() => setWorkspaceOpen((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-3.5 py-2 text-xs font-semibold text-[#FAF8F5] transition hover:bg-[#1B3B2B]/90"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Workspace
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {workspaceOpen && (
                <div className="absolute right-0 mt-3 w-52 rounded-2xl border border-[#1B3B2B]/10 bg-white p-2 shadow-lg">
                  <Link
                    href="/admin/content"
                    onClick={() => setWorkspaceOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#1B3B2B] hover:bg-[#FAF8F5]"
                  >
                    Content CMS
                  </Link>
                  <Link
                    href="/admin/payments"
                    onClick={() => setWorkspaceOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#1B3B2B] hover:bg-[#FAF8F5]"
                  >
                    Payments & Ledger
                  </Link>
                  <Link
                    href="/plans"
                    onClick={() => setWorkspaceOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#1B3B2B] hover:bg-[#FAF8F5]"
                  >
                    Packages & Coupons
                  </Link>
                </div>
              )}
            </div>
          )}

          <Link
            href={userEmail ? '/profile' : '/login'}
            className="flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/20 px-4 py-2 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#1B3B2B]"
          >
            <User className="h-3.5 w-3.5" />
            {userEmail ? 'Profile' : 'Login'}
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-[#1B3B2B] md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#1B3B2B]/10 bg-[#FAF8F5] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-[#1B3B2B]">
            <Link href="/" onClick={() => setMobileOpen(false)} className="py-1">
              Home
            </Link>
            <div className="border-l-2 border-[#ED8053] pl-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/50">
                Learn Hub
              </p>
              <div className="flex flex-col gap-2">
                <Link href="/learn" onClick={() => setMobileOpen(false)}>
                  Health & Nutrition
                </Link>
                <Link href="/recipes" onClick={() => setMobileOpen(false)}>
                  Healthy Recipes
                </Link>
                <Link href="/fitness" onClick={() => setMobileOpen(false)}>
                  Fitness Studio
                </Link>
              </div>
            </div>
            <Link href="/tracker" onClick={() => setMobileOpen(false)} className="py-1">
              Tracker
            </Link>
            <Link href="/plans" onClick={() => setMobileOpen(false)} className="py-1">
              Plans
            </Link>
            {isStaff && (
              <div className="border-t border-[#1B3B2B]/10 pt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#668D2D]">
                  Workspace
                </p>
                <div className="flex flex-col gap-2">
                  <Link href="/admin/content" onClick={() => setMobileOpen(false)}>
                    Content CMS
                  </Link>
                  <Link href="/admin/payments" onClick={() => setMobileOpen(false)}>
                    Payments & Ledger
                  </Link>
                </div>
              </div>
            )}
            <Link
              href={userEmail ? '/profile' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-full bg-[#1B3B2B] py-2.5 text-center text-sm font-semibold text-[#FAF8F5]"
            >
              {userEmail ? 'My Profile' : 'Login / Sign Up'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
