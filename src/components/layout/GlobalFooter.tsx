import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Phone, Mail, Globe, Dumbbell } from 'lucide-react';
import {
  KAVYA_SOCIALS,
  SURGICONNECT_SOCIALS,
  VIKRAM_HOSPITALS_SOCIALS,
  SocialIconStrip,
} from '@/components/layout/SocialLinks';

export default function GlobalFooter() {
  return (
    <footer className="border-t border-[#1B3B2B]/10 bg-[#1B3B2B] text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-5">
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
              Evidence-based clinical nutrition &amp; metabolic wellness led by{' '}
              <strong className="text-white">Kavyasnutrition</strong> — supported by our
              Qualified Nutritionists &amp; Doctors Panel from{' '}
              <strong className="text-white">SurgiConnect</strong> &amp;{' '}
              <strong className="text-white">Vikram Hospitals</strong>.
            </p>

            {/* Social Strips */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Kavyasnutrition (@kavyasnutrition)
                </p>
                <SocialIconStrip items={KAVYA_SOCIALS} variant="dark" />
              </div>

              <div className="flex flex-wrap gap-8">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                    Partner: SurgiConnect
                  </p>
                  <SocialIconStrip items={SURGICONNECT_SOCIALS} variant="dark" />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                    Partner: Vikram Hospitals
                  </p>
                  <SocialIconStrip items={VIKRAM_HOSPITALS_SOCIALS} variant="dark" />
                </div>
              </div>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-editorial text-sm font-semibold uppercase tracking-wider text-[#ED8053]">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FAF8F5]/80">
              <li>
                <Link href="/plans" className="hover:text-white transition">
                  Clinical Packages
                </Link>
              </li>
              <li>
                <Link href="/tracker" className="hover:text-white transition">
                  Meal Plate Tracker
                </Link>
              </li>
              <li>
                <Link
                  href="/fitness"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#ED8053]/15 px-3 py-1 font-semibold text-[#ED8053] transition hover:bg-[#ED8053] hover:text-white"
                >
                  <Dumbbell className="h-3.5 w-3.5" />
                  <span>Fitness Adda</span>
                </Link>
              </li>
              <li>
                <Link href="/learn" className="hover:text-white transition">
                  Clinical Learn Hub
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About Us &amp; Partners
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white transition">
                  Client &amp; Family Profile
                </Link>
              </li>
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
          <p>In collaboration with SurgiConnect &amp; Vikram Hospitals</p>
        </div>
      </div>
    </footer>
  );
}
