'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Recipe } from '@/types/content';
import { Utensils, Clock, Lock } from 'lucide-react';

const MEAL_TYPES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack'];

export default function RecipesPage() {
  const supabase = createClient();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [mealType, setMealType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Recipe | null>(null);

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('recipes')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });
      setRecipes((data as Recipe[]) || []);
      setLoading(false);
    }
    load();
  }, [supabase]);

  const filtered = mealType === 'All' ? recipes : recipes.filter((r) => r.category === mealType);

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-10 text-[#1B3B2B] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#668D2D]">
            <Utensils className="h-3.5 w-3.5" />
            Nutrition Kitchen
          </p>
          <h1 className="mt-1 text-3xl font-extrabold">Healthy Recipes</h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Raw uncooked gram weights, balanced macros, and 1-2-3 sequencing tips.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {MEAL_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setMealType(type)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                mealType === type
                  ? 'bg-[#668D2D] text-white'
                  : 'border border-[#1B3B2B]/15 bg-white text-[#1B3B2B] hover:border-[#668D2D]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-sm text-[#1B3B2B]/60">Loading recipes...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#1B3B2B]/20 bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#1B3B2B]/70">
              No recipes published in this category yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((rec) => (
              <div
                key={rec.id}
                onClick={() => setSelected(rec)}
                className="group cursor-pointer overflow-hidden rounded-3xl border border-[#1B3B2B]/10 bg-white transition hover:border-[#668D2D]/40 hover:shadow-sm"
              >
                {rec.image_url ? (
                  <img
                    src={rec.image_url}
                    alt={rec.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-[#668D2D]/10 text-[#668D2D]/60">
                    <Utensils className="h-10 w-10" />
                  </div>
                )}

                <div className="p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded-full bg-[#668D2D]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B3B2B]">
                      {rec.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#1B3B2B]/60">
                      <Clock className="h-3.5 w-3.5" /> {rec.prep_time_mins || 15} min
                    </span>
                  </div>
                  <h2 className="text-lg font-bold group-hover:text-[#668D2D]">{rec.title}</h2>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    {rec.calories != null && (
                      <span className="rounded-lg bg-[#FAF8F5] px-2 py-1">{rec.calories} kcal</span>
                    )}
                    {rec.protein_g != null && (
                      <span className="rounded-lg bg-[#1B3B2B]/10 px-2 py-1">P: {rec.protein_g}g</span>
                    )}
                    {rec.fiber_g != null && (
                      <span className="rounded-lg bg-[#668D2D]/15 px-2 py-1">Fiber: {rec.fiber_g}g</span>
                    )}
                    {rec.is_pro && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#ED8053]/15 px-2 py-1 text-[#ED8053]">
                        <Lock className="h-3 w-3" /> Pro
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recipe Detail Modal */}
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

              {selected.image_url && (
                <img
                  src={selected.image_url}
                  alt={selected.title}
                  className="mb-5 h-56 w-full rounded-2xl object-cover"
                />
              )}

              <div className="mb-5 grid grid-cols-5 gap-2 rounded-2xl bg-white p-3 text-center text-xs">
                <div>
                  <p className="font-bold">{selected.calories ?? '-'}</p>
                  <p className="text-[#1B3B2B]/60">kcal</p>
                </div>
                <div>
                  <p className="font-bold">{selected.protein_g ?? '-'}g</p>
                  <p className="text-[#1B3B2B]/60">Protein</p>
                </div>
                <div>
                  <p className="font-bold">{selected.carbs_g ?? '-'}g</p>
                  <p className="text-[#1B3B2B]/60">Carbs</p>
                </div>
                <div>
                  <p className="font-bold">{selected.fat_g ?? '-'}g</p>
                  <p className="text-[#1B3B2B]/60">Fat</p>
                </div>
                <div>
                  <p className="font-bold">{selected.fiber_g ?? '-'}g</p>
                  <p className="text-[#1B3B2B]/60">Fiber</p>
                </div>
              </div>

              {selected.is_pro ? (
                <div className="rounded-2xl border border-[#ED8053]/30 bg-white p-6 text-center">
                  <Lock className="mx-auto h-7 w-7 text-[#ED8053]" />
                  <h3 className="mt-3 text-lg font-bold">Pro Recipe</h3>
                  <p className="mt-1 text-sm text-[#1B3B2B]/70">
                    Enroll in a coaching plan to unlock full raw weights and step-by-step instructions.
                  </p>
                  <Link
                    href="/plans"
                    className="mt-5 inline-flex rounded-full bg-[#668D2D] px-6 py-2.5 text-sm font-semibold text-white"
                  >
                    Book 1-on-1 Consultation
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {selected.sequencing_tip && (
                    <div className="rounded-2xl bg-[#ED8053]/10 p-4 text-sm font-medium text-[#1B3B2B]">
                      <span className="font-bold text-[#ED8053]">1-2-3 Sequencing Tip: </span>
                      {selected.sequencing_tip}
                    </div>
                  )}

                  {Array.isArray(selected.ingredients) && selected.ingredients.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-[#668D2D]">
                        Ingredients (Raw Uncooked Weight)
                      </h3>
                      <ul className="divide-y divide-[#1B3B2B]/10 rounded-2xl bg-white px-4">
                        {selected.ingredients.map((ing, i) => (
                          <li key={i} className="flex justify-between py-2.5 text-sm">
                            <span>{ing.item}</span>
                            <span className="font-semibold text-[#1B3B2B]/75">{ing.weight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(selected.steps) && selected.steps.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-[#668D2D]">
                        Preparation Steps
                      </h3>
                      <ol className="list-decimal space-y-2 pl-5 text-sm text-[#1B3B2B]/85">
                        {selected.steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
