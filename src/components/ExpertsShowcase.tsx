
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Award, ArrowRight, Globe2 } from 'lucide-react';

interface Expert {
  id: string;
  coach_id: string | null;
  display_name: string;
  credentials: string;
  specialty: string;
  bio: string | null;
  photo_url: string | null;
  languages: string | null;
  is_featured: boolean;
}

export default function ExpertsShowcase() {
  const supabase = createClient();
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('experts')
        .select('*')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: true });
      setExperts((data as Expert[]) || []);
      setLoading(false);
    }
    load();
  }, [supabase]);

  if (loading || experts.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#668D2D]">
            <Award className="h-3.5 w-3.5" />
            Our Experts
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#1B3B2B] sm:text-3xl">
            Choose Your Nutritionist
          </h2>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Independent certified specialists — pick the coach that matches your health goal &amp; language.
          </p>
        </div>
      </div>

      {/* Horizontal Floating Card Strip */}
      <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
        {experts.map((exp) => (
          <div
            key={exp.id}
            className="w-[300px] shrink-0 snap-start rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 shadow-sm transition hover:border-[#ED8053]/50 hover:shadow-md"
          >
            <div className="flex items-center gap-3.5">
              {exp.photo_url ? (
                <img
                  src={exp.photo_url}
                  alt={exp.display_name}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1B3B2B] text-lg font-extrabold text-[#FAF8F5]">
                  {exp.display_name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                {exp.is_featured && (
                  <span className="mb-0.5 inline-block rounded-full bg-[#ED8053]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#ED8053]">
                    Featured Lead
                  </span>
                )}
                <h3 className="truncate text-base font-bold text-[#1B3B2B]">
                  {exp.display_name}
                </h3>
                <p className="truncate text-xs text-[#668D2D] font-semibold">
                  {exp.specialty}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs font-medium text-[#1B3B2B]/80">{exp.credentials}</p>
            {exp.bio && (
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#1B3B2B]/65">
                {exp.bio}
              </p>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-[#1B3B2B]/10 pt-4">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1B3B2B]/60">
                <Globe2 className="h-3 w-3" />
                {exp.languages || 'English, Telugu'}
              </span>
              <Link
                href={exp.coach_id ? `/plans?ref=${exp.coach_id}` : '/plans'}
                className="inline-flex items-center gap-1 rounded-full bg-[#1B3B2B] px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F5] transition hover:bg-[#ED8053]"
              >
                Select <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
