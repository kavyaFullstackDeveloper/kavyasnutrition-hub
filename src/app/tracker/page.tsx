'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Plus,
  Trash2,
  Search,
  AlertTriangle,
  CheckCircle2,
  Flame,
  UtensilsCrossed,
  Sparkles,
  Bell,
} from 'lucide-react';
import {
  RAW_FOOD_NUTRIENT_BANK,
  calculateMealEntry,
  calculateClinicalTargets,
  evaluateDailyAlerts,
  type LoggedMealEntry,
  type RawFoodItem,
} from '@/lib/clinicalEngine';
import { createClient } from '@/lib/supabase/client';
import SubscriptionGate from '@/components/auth/SubscriptionGate';

type MealSlot =
  | 'early_morning'
  | 'breakfast'
  | 'mid_morning'
  | 'lunch'
  | 'evening_snack'
  | 'dinner'
  | 'bedtime';

interface SavedMealLog {
  id: string;
  slot: MealSlot;
  slotLabel: string;
  photoUrl: string | null;
  plateDescription: string;
  entries: LoggedMealEntry[];
  totals: {
    calories: number;
    carbs: number;
    protein: number;
    fat: number;
    fiber: number;
  };
  protocolTags: string[];
  notes: string;
  loggedAt: string;
}

const MEAL_SLOTS: { value: MealSlot; label: string }[] = [
  { value: 'early_morning', label: 'Early Morning' },
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'mid_morning', label: 'Mid-Morning' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'evening_snack', label: 'Evening Snack' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'bedtime', label: 'Bedtime' },
];

const PROTOCOL_CHECKLIST = [
  'Food Sequencing (Fiber → Protein → Carbs)',
  '10-min Post-Meal Walk',
  'Seed Cycling Included',
  'Measured Raw Uncooked Weight',
];

export default function TrackerPage() {
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const targets = useMemo(
    () =>
      calculateClinicalTargets({
        age: 32,
        gender: 'female',
        heightCm: 160,
        weightKg: 68,
        activityFactor: 1.375,
        goal: 'diabetes_remission',
        medicalConditions: ['Type 2 Diabetes'],
      }),
    []
  );

  const [selectedSlot, setSelectedSlot] = useState<MealSlot>('lunch');
  const [platePhotoUrl, setPlatePhotoUrl] = useState<string | null>(null);
  const [platePhotoFile, setPlatePhotoFile] = useState<File | null>(null);
  const [plateDescription, setPlateDescription] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedFood, setSelectedFood] = useState<RawFoodItem>(RAW_FOOD_NUTRIENT_BANK[0]);
  const [rawGrams, setRawGrams] = useState<number>(RAW_FOOD_NUTRIENT_BANK[0].defaultRawGrams);
  const [draftEntries, setDraftEntries] = useState<LoggedMealEntry[]>([]);
  const [selectedProtocols, setSelectedProtocols] = useState<string[]>([
    'Food Sequencing (Fiber → Protein → Carbs)',
    'Measured Raw Uncooked Weight',
  ]);
  const [mealNotes, setMealNotes] = useState('');
  const [savingMeal, setSavingMeal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [savedLogs, setSavedLogs] = useState<SavedMealLog[]>([]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(RAW_FOOD_NUTRIENT_BANK.map((f) => f.category)));
    return ['All', ...cats];
  }, []);

  const filteredFoods = useMemo(() => {
    return RAW_FOOD_NUTRIENT_BANK.filter((food) => {
      const matchesCat = selectedCategory === 'All' || food.category === selectedCategory;
      const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const dailyTotals = useMemo(() => {
    return savedLogs.reduce(
      (acc, log) => ({
        calories: acc.calories + log.totals.calories,
        carbs: acc.carbs + log.totals.carbs,
        protein: acc.protein + log.totals.protein,
        fat: acc.fat + log.totals.fat,
        fiber: acc.fiber + log.totals.fiber,
      }),
      { calories: 0, carbs: 0, protein: 0, fat: 0, fiber: 0 }
    );
  }, [savedLogs]);

  const draftTotals = useMemo(() => {
    return draftEntries.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        carbs: acc.carbs + item.carbs,
        protein: acc.protein + item.protein,
        fat: acc.fat + item.fat,
        fiber: acc.fiber + item.fiber,
      }),
      { calories: 0, carbs: 0, protein: 0, fat: 0, fiber: 0 }
    );
  }, [draftEntries]);

  const activeAlerts = useMemo(
    () => evaluateDailyAlerts(dailyTotals, targets),
    [dailyTotals, targets]
  );

  const handleSelectFood = (food: RawFoodItem) => {
    setSelectedFood(food);
    setRawGrams(food.defaultRawGrams);
  };

  const handleAddFoodItem = () => {
    if (!selectedFood || rawGrams <= 0) return;
    const entry = calculateMealEntry(selectedFood, rawGrams);
    setDraftEntries((prev) => [...prev, entry]);
  };

  const handleRemoveDraftItem = (idx: number) => {
    setDraftEntries((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPlatePhotoFile(file);
    setPlatePhotoUrl(URL.createObjectURL(file));
  };

  const toggleProtocol = (tag: string) => {
    setSelectedProtocols((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const canSubmit = draftEntries.length > 0 || Boolean(platePhotoUrl && plateDescription.trim());

  const handleSaveMealLog = async () => {
    if (!canSubmit) return;
    setSavingMeal(true);
    setToast(null);

    const combinedNotes = [
      plateDescription.trim() ? `Plate Items: ${plateDescription.trim()}` : '',
      mealNotes.trim() ? `Notes: ${mealNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      let uploadedPhotoUrl = platePhotoUrl;
      const supabase = createClient();

      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          if (platePhotoFile) {
            const path = `${user.id}/${Date.now()}-${platePhotoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
            const { error: upErr } = await supabase.storage
              .from('meal-plates')
              .upload(path, platePhotoFile);
            if (!upErr) {
              const { data: pub } = supabase.storage.from('meal-plates').getPublicUrl(path);
              uploadedPhotoUrl = pub.publicUrl;
            }
          }

          await supabase.from('meal_logs').insert({
            client_id: user.id,
            meal_slot: selectedSlot,
            photo_url: uploadedPhotoUrl,
            items: draftEntries,
            total_calories: Number(draftTotals.calories.toFixed(1)),
            total_carbs_g: Number(draftTotals.carbs.toFixed(1)),
            total_protein_g: Number(draftTotals.protein.toFixed(1)),
            total_fat_g: Number(draftTotals.fat.toFixed(1)),
            total_fiber_g: Number(draftTotals.fiber.toFixed(1)),
            protocol_tags: selectedProtocols,
            client_notes: combinedNotes,
          });
        }
      }

      const slotLabel =
        MEAL_SLOTS.find((s) => s.value === selectedSlot)?.label || selectedSlot;

      const newLog: SavedMealLog = {
        id: `meal-${Date.now()}`,
        slot: selectedSlot,
        slotLabel,
        photoUrl: uploadedPhotoUrl,
        plateDescription: plateDescription.trim(),
        entries: draftEntries,
        totals: { ...draftTotals },
        protocolTags: selectedProtocols,
        notes: mealNotes.trim(),
        loggedAt: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setSavedLogs((prev) => [newLog, ...prev]);
      setDraftEntries([]);
      setPlatePhotoUrl(null);
      setPlatePhotoFile(null);
      setPlateDescription('');
      setMealNotes('');
      if (photoInputRef.current) photoInputRef.current.value = '';
      setToast(`${slotLabel} plate logged & shared with your coach!`);
    } finally {
      setSavingMeal(false);
    }
  };

  const pct = (val: number, max: number) => Math.min(100, Math.round((val / Math.max(1, max)) * 100));

  return (
    <SubscriptionGate featureName="Meal Plate & Macro Tracker">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Raw Uncooked Weight Tracker
            </span>
            <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B] sm:text-4xl">
              Meal Plate &amp; Nutrient Tracker
            </h1>
            <p className="mt-1 text-sm text-[#1B3B2B]/70">
              Upload meal plate photos and log raw South Indian &amp; global foods to track
              40:30:30 macros and 30g/day fiber.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white">
            <Bell className="h-3.5 w-3.5 text-[#ED8053]" />
            <span>Coach Alerts Active</span>
          </div>
        </div>

        {/* Live Daily Progress Card */}
        <section className="rounded-[1.75rem] bg-[#1B3B2B] p-6 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ED8053]">
                Today&apos;s Live Intake
              </p>
              <p className="mt-1 font-editorial text-3xl font-bold">
                {Math.round(dailyTotals.calories)}{' '}
                <span className="text-base font-normal text-white/70">
                  / {targets.dailyCalories} kcal
                </span>
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold">
              <Flame className="h-4 w-4 text-[#ED8053]" />
              <span>{savedLogs.length} Meal{savedLogs.length === 1 ? '' : 's'} Logged</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Carbs (40%)', val: dailyTotals.carbs, max: targets.carbsGrams, color: 'bg-[#FAF8F5]' },
              { label: 'Protein (30%)', val: dailyTotals.protein, max: targets.proteinGrams, color: 'bg-[#ED8053]' },
              { label: 'Fat (30%)', val: dailyTotals.fat, max: targets.fatGrams, color: 'bg-[#668D2D]' },
              { label: 'Fiber Goal', val: dailyTotals.fiber, max: targets.fiberGrams, color: 'bg-[#A7D36B]' },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/75">{bar.label}</span>
                  <span className="font-bold">
                    {bar.val.toFixed(1)}/{bar.max}g
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${bar.color}`}
                    style={{ width: `${pct(bar.val, bar.max)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Automated Coach Alerts Banner */}
        {activeAlerts.length > 0 && (
          <div className="space-y-2">
            {activeAlerts.map((alert, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold ${
                  alert.severity === 'critical'
                    ? 'border-[#ED8053]/50 bg-[#ED8053]/15 text-[#1B3B2B]'
                    : 'border-[#668D2D]/40 bg-[#668D2D]/10 text-[#1B3B2B]'
                }`}
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#ED8053]" />
                <span>Coach Alert: {alert.message}</span>
              </div>
            ))}
          </div>
        )}

        {toast && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#668D2D]/30 bg-[#668D2D]/10 px-4 py-3 text-xs font-semibold text-[#1B3B2B]">
            <CheckCircle2 className="h-4 w-4 text-[#668D2D]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Main Grid: Builder + Draft Plate */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="wellness-card p-6 lg:col-span-7 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
                1. Build Your Meal Plate
              </h2>
              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value as MealSlot)}
                className="rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#1B3B2B] outline-none focus:border-[#ED8053]"
              >
                {MEAL_SLOTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-[#668D2D]/35 bg-[#FAF8F5] p-4 transition hover:border-[#ED8053]">
              {platePhotoUrl ? (
                <img
                  src={platePhotoUrl}
                  alt="Meal plate preview"
                  className="h-16 w-16 rounded-xl object-cover border border-[#1B3B2B]/10"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white text-[#668D2D] shadow-sm">
                  <Camera className="h-6 w-6" />
                </div>
              )}
              <div className="flex-1">
                <p className="text-sm font-semibold text-[#1B3B2B]">
                  {platePhotoUrl ? 'Change Meal Plate Photo' : 'Upload Meal Plate Photo'}
                </p>
                <p className="text-xs text-[#1B3B2B]/65">
                  Snap a clear top-down photo to review portion balance.
                </p>
              </div>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>

            {/* Optional Plate Description Input Box (Visible to Client & Coach) */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/65">
                What&apos;s on your plate? (Optional — Visible to You &amp; Coach)
              </label>
              <textarea
                rows={2}
                value={plateDescription}
                onChange={(e) => setPlateDescription(e.target.value)}
                placeholder="Optional: Type items & portions (e.g., 2 ragi mudda, palak dal, 2 boiled eggs, cucumber salad)…"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-xs outline-none focus:border-[#ED8053]"
              />
            </div>

            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B3B2B]/45" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ragi, millet, toor dal, paneer, flax seeds…"
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-[#1B3B2B] text-white'
                        : 'border border-[#1B3B2B]/15 bg-white text-[#1B3B2B]/70 hover:border-[#668D2D]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {filteredFoods.map((food) => {
                const active = selectedFood.id === food.id;
                return (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => handleSelectFood(food)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? 'border-[#ED8053] bg-[#ED8053]/10'
                        : 'border-[#1B3B2B]/10 bg-[#FAF8F5] hover:border-[#668D2D]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-[#1B3B2B]">{food.name}</p>
                      <p className="text-[11px] text-[#1B3B2B]/60">
                        Per 100g raw: {food.per100g.calories} kcal · P {food.per100g.protein}g · F{' '}
                        {food.per100g.fiber}g
                      </p>
                    </div>
                    {food.clinicalTag && (
                      <span className="ml-2 shrink-0 rounded-full bg-[#668D2D]/15 px-2 py-0.5 text-[10px] font-semibold text-[#668D2D]">
                        {food.clinicalTag}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 rounded-2xl bg-[#FAF8F5] p-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/65">
                  Selected Food
                </label>
                <p className="text-sm font-bold text-[#1B3B2B]">{selectedFood.name}</p>
              </div>
              <div className="w-full sm:w-28">
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/65">
                  Raw Grams
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={rawGrams}
                  onChange={(e) => setRawGrams(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-[#ED8053]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddFoodItem}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#ED8053] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D96A3D]"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="wellness-card p-6 lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
                2. Plate Summary ({MEAL_SLOTS.find((s) => s.value === selectedSlot)?.label})
              </h2>

              {draftEntries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#1B3B2B]/15 bg-[#FAF8F5] p-8 text-center">
                  <Sparkles className="mx-auto h-7 w-7 text-[#1B3B2B]/30" />
                  <p className="mt-2 text-xs text-[#1B3B2B]/65">
                    Select raw food items to evaluate macros, or upload a photo + optional plate note.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {draftEntries.map((item, idx) => (
                    <div
                      key={`${item.foodId}-${idx}`}
                      className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#1B3B2B]">
                          {item.name} ({item.rawGrams}g raw)
                        </p>
                        <p className="text-[11px] text-[#1B3B2B]/65">
                          {item.calories} kcal · C {item.carbs}g · P {item.protein}g · Fat{' '}
                          {item.fat}g · Fiber {item.fiber}g
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDraftItem(idx)}
                        className="p-1.5 text-[#1B3B2B]/40 hover:text-[#ED8053]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-5 gap-2 rounded-2xl bg-[#1B3B2B]/5 p-3 text-center">
                <div>
                  <p className="text-[10px] text-[#1B3B2B]/60">kcal</p>
                  <p className="text-xs font-bold text-[#1B3B2B]">{Math.round(draftTotals.calories)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#1B3B2B]/60">Carbs</p>
                  <p className="text-xs font-bold text-[#1B3B2B]">{draftTotals.carbs.toFixed(1)}g</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#D96A3D]">Prot</p>
                  <p className="text-xs font-bold text-[#D96A3D]">{draftTotals.protein.toFixed(1)}g</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#668D2D]">Fat</p>
                  <p className="text-xs font-bold text-[#668D2D]">{draftTotals.fat.toFixed(1)}g</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#668D2D]">Fiber</p>
                  <p className="text-xs font-bold text-[#668D2D]">{draftTotals.fiber.toFixed(1)}g</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
                  Clinical Protocol Tags
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PROTOCOL_CHECKLIST.map((tag) => {
                    const active = selectedProtocols.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleProtocol(tag)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? 'bg-[#668D2D] text-white'
                            : 'border border-[#1B3B2B]/15 bg-[#FAF8F5] text-[#1B3B2B]/70'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <textarea
                rows={2}
                value={mealNotes}
                onChange={(e) => setMealNotes(e.target.value)}
                placeholder="Optional note (hunger, bloating, post-meal glucose)…"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
              />
            </div>

            <button
              type="button"
              disabled={!canSubmit || savingMeal}
              onClick={handleSaveMealLog}
              className="w-full rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#27533D] disabled:opacity-50"
            >
              {savingMeal ? 'Logging Plate…' : 'Log Meal Plate'}
            </button>
          </div>
        </div>

        {savedLogs.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
              Today&apos;s Logged Plates ({savedLogs.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {savedLogs.map((log) => (
                <div key={log.id} className="wellness-card flex gap-4 p-4">
                  {log.photoUrl && (
                    <img
                      src={log.photoUrl}
                      alt={log.slotLabel}
                      className="h-20 w-20 shrink-0 rounded-2xl object-cover border border-[#1B3B2B]/10"
                    />
                  )}
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#668D2D]">
                        {log.slotLabel} · {log.loggedAt}
                      </span>
                      <span className="text-xs font-bold text-[#1B3B2B]">
                        {Math.round(log.totals.calories)} kcal
                      </span>
                    </div>
                    {log.plateDescription && (
                      <p className="text-xs font-medium text-[#1B3B2B] bg-[#FAF8F5] rounded-lg px-2.5 py-1.5 border border-[#1B3B2B]/10">
                        {log.plateDescription}
                      </p>
                    )}
                    {log.entries.length > 0 && (
                      <p className="text-xs text-[#1B3B2B]/75">
                        {log.entries.map((e) => `${e.name} (${e.rawGrams}g)`).join(', ')}
                      </p>
                    )}
                    <p className="text-[11px] font-semibold text-[#D96A3D]">
                      C {log.totals.carbs.toFixed(1)}g · P {log.totals.protein.toFixed(1)}g · Fat{' '}
                      {log.totals.fat.toFixed(1)}g · Fiber {log.totals.fiber.toFixed(1)}g
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </SubscriptionGate>
  );
}
