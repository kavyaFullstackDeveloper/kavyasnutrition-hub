'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Workout } from '@/types/content';
import { Dumbbell, Lock, Repeat, Timer } from 'lucide-react';

const FIT_CATEGORIES = ['All', 'Home Strength', 'Core', 'Mobility', 'Diabetes Walk', 'PCOD Strength'];

export default function FitnessPage() {
  const supabase = createClient();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('workouts')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });
      setWorkouts((data as Workout[]) || []);
      setLoading(false);
    }
    load();
  }, [supabase]);

  const filtered = category === 'All' ? workouts : workouts.filter((w) => w.category === category);

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-10 text-[#1B3B2B] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#ED8053]">
            <Dumbbell className="h-3.5 w-3.5" />
            Fitness Studio
          </p>
          <h1 className="mt-1 text-3xl font-extrabold">Guided Movement Library</h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Visual looping exercise demos with sets, reps, and rest timers — zero language barrier.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {FIT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[#ED8053] text-white'
                  : 'border border-[#1B3B2B]/15 bg-white text-[#1B3B2B] hover:border-[#ED8053]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-sm text-[#1B3B2B]/60">Loading workouts...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#1B3B2B]/20 bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#1B3B2B]/70">
              No workout clips published in this category yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((w) => (
              <div
                key={w.id}
                className="overflow-hidden rounded-3xl border border-[#1B3B2B]/10 bg-white shadow-sm"
              >
                <div className="relative h-52 bg-[#1B3B2B]/5">
                  {w.is_pro ? (
                    <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                      <Lock className="h-7 w-7 text-[#ED8053]" />
                      <p className="mt-2 text-xs font-bold">Pro Custom Workout</p>
                      <Link
                        href="/plans"
                        className="mt-3 rounded-full bg-[#1B3B2B] px-4 py-1.5 text-xs font-semibold text-[#FAF8F5]"
                      >
                        Unlock Plan
                      </Link>
                    </div>
                  ) : w.media_type === 'video' ? (
                    <video
                      src={w.media_url}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={w.media_url}
                      alt={w.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="p-5">
                  <div className="mb-2 flex items-center justify-between text-[11px] font-semibold">
                    <span className="rounded-full bg-[#ED8053]/15 px-2.5 py-0.5 text-[#ED8053]">
                      {w.category}
                    </span>
                    <span className="text-[#1B3B2B]/60">{w.difficulty || 'Beginner'}</span>
                  </div>
                  <h2 className="text-lg font-bold">{w.title}</h2>
                  {w.target_muscle && (
                    <p className="mt-0.5 text-xs text-[#1B3B2B]/65">Target: {w.target_muscle}</p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F5] px-2.5 py-1">
                      <Repeat className="h-3.5 w-3.5 text-[#1B3B2B]" />
                      {w.sets} × {w.reps}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F5] px-2.5 py-1">
                      <Timer className="h-3.5 w-3.5 text-[#ED8053]" />
                      {w.rest_seconds || 45}s rest
                    </span>
                  </div>

                  {w.instructions && (
                    <p className="mt-3 text-xs leading-relaxed text-[#1B3B2B]/75">
                      {w.instructions}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
