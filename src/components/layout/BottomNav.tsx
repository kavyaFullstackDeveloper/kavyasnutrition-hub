'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  UtensilsCrossed,
  Dumbbell,
  Sparkles,
  BookOpen,
  User,
} from 'lucide-react';

const NAV_TABS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/tracker', label: 'Tracker', icon: UtensilsCrossed },
  { href: '/fitness', label: 'Fitness', icon: Dumbbell },
  { href: '/plans', label: 'Plans', icon: Sparkles },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#1B3B2B]/10 bg-white/95 backdrop-blur-lg md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-6">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.href === '/'
              ? pathname === '/'
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="relative flex flex-col items-center justify-center gap-1 transition-colors"
            >
              {isActive && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#ED8053]" />
              )}
              <Icon
                className={`h-5 w-5 transition-transform ${
                  isActive
                    ? 'scale-105 text-[#ED8053] stroke-[2.25]'
                    : 'text-[#1B3B2B]/55 stroke-[1.75]'
                }`}
              />
              <span
                className={`text-[10px] font-semibold tracking-wide ${
                  isActive ? 'text-[#1B3B2B]' : 'text-[#1B3B2B]/55'
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
