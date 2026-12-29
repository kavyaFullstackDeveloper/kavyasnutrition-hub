'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MessageCircle,
  Phone,
  Mail,
  Globe,
} from 'lucide-react';

export default function GlobalFooter() {
  return (
    <footer className="border-t border-[#1B3B2B]/10 bg-[#1B3B2B] text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-white/20 bg-white">
                <Image
                  src="/assets/brand/logo.png"
                  alt="Kavyasnutrition Hub"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-editorial text-xl font-bold text-white">
                  Kavyasnutrition Hub
                </h3>
                <p className="text-xs uppercase tracking-[0.16em] text-[#ED8053]">
                  hub.kavyasnutrition.com
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#FAF8F5]/80">
              Evidence-based clinical nutrition, metabolic wellness, diabetes remission,
              PCOD fertility, and maternal health programs led by Kavya Yadla &amp;
              Dr. Kishore.
            </p>
            {/* Social Icons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="https://instagram.com/kavyasnutrition"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @kavyasnutrition"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#ED8053]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://youtube.com/@kavyasnutrition"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube @kavyasnutrition"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#ED8053]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com/company/kavyasnutrition"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn @kavyasnutrition"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#ED8053]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href="https://wa.me/919553591993"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Kavyasnutrition"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#668D2D] text-white transition hover:bg-[#ED8053]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <span className="text-xs font-medium text-[#FAF8F5]/75">
                @kavyasnutrition
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-editorial text-sm font-semibold uppercase tracking-wider text-[#ED8053]">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FAF8F5]/80">
              <li><Link href="/plans" className="hover:text-white transition">Transformation Packages</Link></li>
              <li><Link href="/tracker" className="hover:text-white transition">Meal Plate Tracker</Link></li>
              <li><Link href="/learn" className="hover:text-white transition">Clinical Learn Hub</Link></li>
              <li><Link href="/profile" className="hover:text-white transition">Client &amp; Family Profiles</Link></li>
              <li><Link href="/coach" className="hover:text-white transition">Nutritionist Panel</Link></li>
              <li><Link href="/admin" className="hover:text-white transition">Super Admin Vault</Link></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="font-editorial text-sm font-semibold uppercase tracking-wider text-[#ED8053]">
              Contact &amp; Support
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#FAF8F5]/85">
              <li>
                <a
                  href="tel:+919553591993"
                  className="flex items-center gap-2.5 hover:text-white transition"
                >
                  <Phone className="h-4 w-4 text-[#668D2D]" />
                  <span>+91 95535 91993</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:kavyasnutrition@gmail.com"
                  className="flex items-center gap-2.5 hover:text-white transition"
                >
                  <Mail className="h-4 w-4 text-[#668D2D]" />
                  <span>kavyasnutrition@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="https://kavyasnutrition.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-white transition"
                >
                  <Globe className="h-4 w-4 text-[#668D2D]" />
                  <span>kavyasnutrition.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#FAF8F5]/60 sm:flex-row">
          <p>© 2026 Kavyasnutrition Hub. All rights reserved.</p>
          <p>Global Clinical Nutrition &amp; Metabolic Wellness · India &amp; Worldwide</p>
        </div>
      </div>
    </footer>
  );
}
