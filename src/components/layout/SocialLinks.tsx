import React from 'react';

interface SocialLinkItem {
  name: string;
  href: string;
  svg: React.ReactNode;
  hoverClass?: string;
}

const iconClass = 'h-4 w-4';

export const KAVYA_SOCIALS: SocialLinkItem[] = [
  {
    name: 'Instagram @kavyasnutrition',
    href: 'https://www.instagram.com/kavyasnutrition/',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn Kavyasnutrition',
    href: 'https://www.linkedin.com/in/kavyasnutrition/',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: 'Facebook Kavyasnutrition',
    href: 'https://www.facebook.com/kavyasnutrition',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: 'X (Twitter) @kavyasnutrition',
    href: 'https://x.com/kavyasnutrition',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: 'YouTube @kavyasnutrition',
    href: 'https://www.youtube.com/@kavyasnutrition',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </svg>
    ),
  },
  {
    name: 'WhatsApp +91 95535 91993',
    href: 'https://wa.me/919553591993',
    hoverClass: 'bg-[#668D2D] hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
];

export const SURGICONNECT_SOCIALS: SocialLinkItem[] = [
  {
    name: 'SurgiConnect Instagram',
    href: 'https://www.instagram.com/surgi.connect/',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'SurgiConnect Facebook',
    href: 'https://www.facebook.com/profile.php?id=61594604145345',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: 'SurgiConnect YouTube',
    href: 'https://www.youtube.com/@SurgiConnect',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </svg>
    ),
  },
];

export const VIKRAM_HOSPITALS_SOCIALS: SocialLinkItem[] = [
  {
    name: 'Vikram Hospitals YouTube',
    href: 'https://www.youtube.com/@vikramhospitals',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </svg>
    ),
  },
  {
    name: 'Vikram Hospitals Instagram',
    href: 'https://www.instagram.com/vikramhospitals.in/',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'Vikram Hospitals Facebook',
    href: 'https://www.facebook.com/vikramhospitals',
    hoverClass: 'hover:bg-[#ED8053]',
    svg: (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
];

export function SocialIconStrip({
  items,
  variant = 'dark',
}: {
  items: SocialLinkItem[];
  variant?: 'dark' | 'light';
}) {
  const baseClass =
    variant === 'dark'
      ? 'bg-white/10 text-white'
      : 'bg-[#1B3B2B]/5 text-[#1B3B2B] hover:text-white';

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.name}
          title={item.name}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition ${baseClass} ${item.hoverClass || 'hover:bg-[#ED8053]'}`}
        >
          {item.svg}
        </a>
      ))}
    </div>
  );
}
