'use client';

import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

type LangOption = { code: string; label: string };

export default function LanguageSwitcher() {
  const { currentLang, changeLanguage } = useLanguage();
  const [allLanguages, setAllLanguages] = useState<LangOption[]>([
    { code: 'en', label: 'English' },
  ]);

  useEffect(() => {
    const syncGoogleLanguages = () => {
      const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (!combo || combo.options.length <= 1) return false;

      const list: LangOption[] = Array.from(combo.options)
        .filter((opt) => opt.value)
        .map((opt) => ({
          code: opt.value,
          label: opt.text,
        }));

      setAllLanguages([{ code: 'en', label: 'English' }, ...list]);
      return true;
    };

    if (syncGoogleLanguages()) return;

    const timer = setInterval(() => {
      if (syncGoogleLanguages()) clearInterval(timer);
    }, 400);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-[#1B3B2B]/15 bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#668D2D]">
      <Globe className="h-3.5 w-3.5 text-[#668D2D] shrink-0" />
      <select
        aria-label="Select Language"
        value={currentLang}
        onChange={(e) => changeLanguage(e.target.value)}
        className="max-w-[115px] truncate bg-transparent text-xs font-semibold text-[#1B3B2B] outline-none cursor-pointer pr-1"
      >
        {allLanguages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
}
