
'use client';

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  PlayCircle,
  Search,
  Clock,
  FileText,
  X,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';

type LearnCategory =
  | 'all'
  | 'diabetes'
  | 'pcod'
  | 'fat_loss'
  | 'postpartum'
  | 'super_gut';

type ContentType = 'article' | 'video' | 'clinical_note';

interface LearnItem {
  id: string;
  title: string;
  summary: string;
  category: Exclude<LearnCategory, 'all'>;
  categoryLabel: string;
  contentType: ContentType;
  readTimeMinutes: number;
  author: string;
  thumbnailBg: string;
  keyTakeaways: string[];
  bodyParagraphs: string[];
  youtubeEmbedUrl?: string;
}

const CATEGORIES: { id: LearnCategory; label: string }[] = [
  { id: 'all', label: 'All Topics' },
  { id: 'diabetes', label: 'Diabetes Remission' },
  { id: 'pcod', label: 'PCOD & Fertility' },
  { id: 'fat_loss', label: 'Fat Loss' },
  { id: 'postpartum', label: 'Postpartum & Lactation' },
  { id: 'super_gut', label: 'Super Gut' },
];

const LEARN_LIBRARY: LearnItem[] = [
  {
    id: 'diabetes-food-sequencing',
    title: '1-2-3 Food Sequencing to Flatten Post-Meal Glucose Spikes',
    summary:
      'Why eating fiber first, protein & fat second, and South Indian carbs last lowers post-meal sugar without cutting out rice or millets.',
    category: 'diabetes',
    categoryLabel: 'Diabetes Remission',
    contentType: 'article',
    readTimeMinutes: 5,
    author: 'Kavya Yadla',
    thumbnailBg: 'bg-[#1B3B2B]',
    keyTakeaways: [
      'Start every main meal with raw salad or cooked fibrous vegetables.',
      'Follow with dal, curd, paneer, eggs, or lean protein + healthy fats.',
      'Finish with measured millets, hand-pounded brown rice, or ragi.',
      'Add a gentle 10-minute post-meal walk to clear glucose via muscles.',
    ],
    bodyParagraphs: [
      'Glucose spikes happen fastest when refined or simple carbohydrates hit an empty stomach. By placing a viscous fiber mesh from raw vegetables in the upper gut first, digestion slows down dramatically.',
      'Protein and healthy fats further stimulate GLP-1 release, giving you steady satiety and gentler insulin demand—while letting you enjoy traditional South Indian staples in measured raw uncooked gram portions.',
    ],
  },
  {
    id: 'pcod-seed-cycling',
    title: 'Seed Cycling Protocol for PCOD, Regular Cycles & Fertility',
    summary:
      'How to pair flax, pumpkin, sesame, and sunflower seeds across your follicular and luteal phases using raw daily weights.',
    category: 'pcod',
    categoryLabel: 'PCOD & Fertility',
    contentType: 'clinical_note',
    readTimeMinutes: 4,
    author: 'Kavya Yadla',
    thumbnailBg: 'bg-[#668D2D]',
    keyTakeaways: [
      'Phase 1 (Days 1–14): 15g ground flax seeds + 15g raw pumpkin seeds daily.',
      'Phase 2 (Days 15–28): 15g sesame seeds (nuvvulu) + 15g sunflower seeds daily.',
      'Grind flax seeds fresh so lignans and omega-3 ALA stay bioavailable.',
    ],
    bodyParagraphs: [
      'Seed cycling supports gentle hormonal balance alongside a strict 40:30:30 macronutrient split and 30g/day fiber target.',
      'Zinc in pumpkin seeds and lignans in flax support estrogen metabolism during the first half of the cycle, while selenium and vitamin E in sunflower and sesame seeds nourish progesterone production in the second half.',
    ],
  },
  {
    id: 'fat-loss-raw-weights',
    title: 'Why We Measure Food in Raw Uncooked Grams for Fat Loss',
    summary:
      'Cooked rice, dal, and millets absorb wildly different amounts of water. Measuring raw prevents hidden 300+ kcal tracking errors.',
    category: 'fat_loss',
    categoryLabel: 'Fat Loss',
    contentType: 'video',
    readTimeMinutes: 6,
    author: 'Kavya Yadla',
    thumbnailBg: 'bg-[#ED8053]',
    keyTakeaways: [
      '100g raw foxtail millet yields ~280–320g cooked depending on water.',
      'Log raw uncooked weights inside the Meal Plate Tracker for accuracy.',
      'Pair your TDEE − 350 kcal deficit with 30% protein to preserve lean muscle.',
    ],
    bodyParagraphs: [
      'When clients hit a fat-loss plateau, the most common culprit is inconsistent portion measurement. Weighing grains, pulses, and cooking oil before they touch the stove keeps your daily calorie deficit predictable and stress-free.',
    ],
    youtubeEmbedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
  },
  {
    id: 'postpartum-diastasis-check',
    title: 'Postpartum Safe Core: The 2-Finger Diastasis Recti Check',
    summary:
      'How to check abdominal separation at home before starting planks or crunches—plus lactation-safe (TDEE + 300) − 350 kcal fueling.',
    category: 'postpartum',
    categoryLabel: 'Postpartum & Lactation',
    contentType: 'clinical_note',
    readTimeMinutes: 5,
    author: 'Dr. Kishore & Kavya Yadla',
    thumbnailBg: 'bg-[#1B3B2B]',
    keyTakeaways: [
      'Check 2 inches above and below the navel during a gentle head lift.',
      'If the gap is 2+ fingers wide, avoid crunches and high-pressure planks.',
      'Start with 360° ribcage breathing, heel slides, and glute bridges.',
    ],
    bodyParagraphs: [
      'Maternal recovery requires nourishing both milk supply and connective tissue repair. Using the (TDEE + 300 lactation) − 350 kcal formula lets mothers lose fat gently without compromising energy, iron, or calcium.',
    ],
  },
  {
    id: 'super-gut-fiber-diversity',
    title: 'Building a 30g/Day Fiber Habit Without Gas or Bloating',
    summary:
      'Step-by-step gut adaptation using cooked vegetables, soaked pulses, curd, and buttermilk to hit 30g daily fiber comfortably.',
    category: 'super_gut',
    categoryLabel: 'Super Gut',
    contentType: 'article',
    readTimeMinutes: 4,
    author: 'Kavya Yadla',
    thumbnailBg: 'bg-[#668D2D]',
    keyTakeaways: [
      'Increase fiber gradually by 5g every 3–4 days alongside 2.5–3L water.',
      'Soak dals and whole moong overnight with ginger or cumin to reduce gas.',
      'Include daily fermented foods like homemade curd or spiced buttermilk.',
    ],
    bodyParagraphs: [
      'Jumping straight from 10g to 30g of fiber overnight can trigger temporary bloating. Build tolerance steadily by spreading fiber across breakfast, lunch, snack, and dinner while pairing soluble gel fibers with adequate hydration.',
    ],
  },
];

export default function LearnPage() {
  const [selectedCategory, setSelectedCategory] = useState<LearnCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState<LearnItem | null>(null);

  const filteredItems = useMemo(() => {
    return LEARN_LIBRARY.filter((item) => {
      const matchesCat =
        selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
            <BookOpen className="h-3.5 w-3.5" />
            Evidence-Based Education
          </span>
          <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B] sm:text-4xl">
            Clinical Learn Hub
          </h1>
          <p className="mt-1 max-w-xl text-sm text-[#1B3B2B]/70">
            Actionable guides, clinical protocol notes, and video lessons on Diabetes
            Remission, PCOD, Fat Loss, Postpartum care, and Super Gut health.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B3B2B]/45" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles & videos…"
            className="w-full rounded-full border border-[#1B3B2B]/15 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#ED8053]"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#1B3B2B] text-white'
                  : 'border border-[#1B3B2B]/15 bg-white text-[#1B3B2B]/75 hover:border-[#668D2D]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Content Grid */}
      {filteredItems.length === 0 ? (
        <div className="wellness-card p-12 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-[#1B3B2B]/25" />
          <p className="mt-2 text-sm text-[#1B3B2B]/70">
            No guides match your search. Try another keyword or category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              onClick={() => setActiveItem(item)}
              className="wellness-card group cursor-pointer overflow-hidden flex flex-col transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div
                className={`relative h-36 ${item.thumbnailBg} p-5 text-white flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
                    {item.categoryLabel}
                  </span>
                  {item.contentType === 'video' ? (
                    <PlayCircle className="h-6 w-6 text-white/90" />
                  ) : (
                    <FileText className="h-5 w-5 text-white/80" />
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/80">
                  <Clock className="h-3.5 w-3.5" />
                  {item.readTimeMinutes} min {item.contentType === 'video' ? 'watch' : 'read'}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 space-y-3">
                <h2 className="font-editorial text-lg font-bold leading-snug text-[#1B3B2B] group-hover:text-[#ED8053] transition-colors">
                  {item.title}
                </h2>
                <p className="flex-1 text-xs leading-relaxed text-[#1B3B2B]/75">
                  {item.summary}
                </p>
                <div className="flex items-center justify-between border-t border-[#1B3B2B]/10 pt-3 text-xs font-semibold">
                  <span className="text-[#1B3B2B]/60">By {item.author}</span>
                  <span className="inline-flex items-center gap-1 text-[#668D2D]">
                    {item.contentType === 'video' ? 'Watch' : 'Read Guide'}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Article / Video Reader Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] bg-white p-6 shadow-2xl sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex rounded-full bg-[#668D2D]/12 px-3 py-1 text-[11px] font-semibold text-[#668D2D]">
                  {activeItem.categoryLabel}
                </span>
                <h2 className="mt-2 font-editorial text-2xl font-bold text-[#1B3B2B]">
                  {activeItem.title}
                </h2>
                <p className="mt-1 text-xs text-[#1B3B2B]/60">
                  By {activeItem.author} · {activeItem.readTimeMinutes} min{' '}
                  {activeItem.contentType === 'video' ? 'watch' : 'read'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close reader"
                className="rounded-full bg-[#FAF8F5] p-2 text-[#1B3B2B]/70 hover:bg-[#ED8053]/15 hover:text-[#ED8053]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Embedded YouTube Player (for Video Items) */}
            {activeItem.youtubeEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-[#1B3B2B]/10 aspect-video bg-black">
                <iframe
                  src={activeItem.youtubeEmbedUrl}
                  title={activeItem.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            <div className="space-y-3 text-sm leading-relaxed text-[#1B3B2B]/85">
              {activeItem.bodyParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] p-5 border border-[#1B3B2B]/10 space-y-2.5">
              <h3 className="font-editorial text-sm font-bold uppercase tracking-wider text-[#1B3B2B]">
                Key Clinical Takeaways
              </h3>
              <ul className="space-y-2 text-xs text-[#1B3B2B]/80">
                {activeItem.keyTakeaways.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#668D2D]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setActiveItem(null)}
              className="w-full rounded-full bg-[#1B3B2B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#27533D]"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
