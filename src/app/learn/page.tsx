
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Article } from '@/types/content';
import { BookOpen, FileText, Lock, ArrowRight } from 'lucide-react';

const CATEGORIES = ['All', 'Diabetes', 'PCOD & Fertility', 'Nutrition Basics', 'Weight Management', 'Longevity'];

export default function LearnPage() {
  const supabase = createClient();
  const [articles, setArticles] = useState<Article[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Article | null>(null);

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('articles')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });
      setArticles((data as Article[]) || []);
      setLoading(false);
    }
    load();
  }, [supabase]);

  const filtered = category === 'All' ? articles : articles.filter((a) => a.category === category);

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-10 text-[#1B3B2B] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#668D2D]">
              <BookOpen className="h-3.5 w-3.5" />
              Learn Hub
            </p>
            <h1 className="mt-1 text-3xl font-extrabold">Health &amp; Nutrition Guides</h1>
            <p className="mt-1 text-sm text-[#1B3B2B]/70">
              Evidence-based clinical guides on blood sugar, PCOD, and South Indian metabolic health.
            </p>
          </div>
          <Link
            href="/recipes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ED8053] hover:underline"
          >
            Explore Healthy Recipes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[#1B3B2B] text-[#FAF8F5]'
                  : 'border border-[#1B3B2B]/15 bg-white text-[#1B3B2B] hover:border-[#1B3B2B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-sm text-[#1B3B2B]/60">Loading guides...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#1B3B2B]/20 bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#1B3B2B]/70">
              No guides published in this category yet.
            </p>
          </div>
        ) : (
          <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
            {filtered.map((art) => (
              <article
                key={art.id}
                onClick={() => setSelected(art)}
                className="group mb-6 break-inside-avoid cursor-pointer overflow-hidden rounded-3xl border border-[#1B3B2B]/10 bg-white transition hover:border-[#1B3B2B]/30 hover:shadow-sm"
              >
                {art.cover_image_url ? (
                  <img
                    src={art.cover_image_url}
                    alt={art.title}
                    className="block h-auto w-full"
                  />
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center bg-[#1B3B2B]/5 text-[#1B3B2B]/40">
                    <BookOpen className="h-10 w-10" />
                  </div>
                )}

                <div className="p-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#668D2D]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B3B2B]">
                      {art.category}
                    </span>
                    {art.is_pro && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ED8053]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#ED8053]">
                        <Lock className="h-3 w-3" /> Pro
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold group-hover:text-[#ED8053]">{art.title}</h2>
                  {art.summary && (
                    <p className="mt-2 line-clamp-2 text-sm text-[#1B3B2B]/70">{art.summary}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Reader Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FAF8F5] p-6 shadow-xl sm:p-8">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-[#668D2D]/15 px-2.5 py-0.5 text-xs font-semibold">
                    {selected.category}
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold">{selected.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full border border-[#1B3B2B]/20 px-3 py-1 text-xs font-semibold hover:bg-white"
                >
                  Close
                </button>
              </div>

              {selected.cover_image_url && (
                <img
                  src={selected.cover_image_url}
                  alt={selected.title}
                  className="mx-auto mb-5 max-h-[75vh] w-auto max-w-full rounded-2xl object-contain"
                />
              )}

              {selected.is_pro ? (
                <div className="rounded-2xl border border-[#ED8053]/30 bg-white p-6 text-center">
                  <Lock className="mx-auto h-7 w-7 text-[#ED8053]" />
                  <h3 className="mt-3 text-lg font-bold">Members-Only Clinical Protocol</h3>
                  <p className="mt-1 text-sm text-[#1B3B2B]/70">
                    Book a 1-on-1 consultation to unlock full protocols, PDFs, and personalized coaching.
                  </p>
                  <Link
                    href="/plans"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-2.5 text-sm font-semibold text-[#FAF8F5]"
                  >
                    Book 1-on-1 Consultation
                  </Link>
                </div>
              ) : (
                <>
                  <div className="whitespace-pre-line text-sm leading-relaxed text-[#1B3B2B]/85">
                    {selected.content}
                  </div>
                  {selected.pdf_url && (
                    <a
                      href={selected.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5]"
                    >
                      <FileText className="h-4 w-4" />
                      Download PDF Guide
                    </a>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
