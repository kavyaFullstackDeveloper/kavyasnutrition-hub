
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Droplets,
  Plus,
  Minus,
  RotateCcw,
  Calculator,
  Gamepad2,
  Trophy,
  Sparkles,
  CheckCircle2,
  Bell,
} from 'lucide-react';

const FOOD_QUIZ_ITEMS = [
  { name: 'Cucumber & Carrot Salad', slot: 'fiber', tip: 'Eat FIRST! Coats the gut and slows glucose spike.' },
  { name: '2 Boiled Eggs / Paneer', slot: 'protein', tip: 'Eat SECOND! Supports muscle & satiety.' },
  { name: 'Brown Rice / Ragi Mudda', slot: 'carb', tip: 'Eat LAST! Lowest glycemic impact.' },
  { name: 'Palak / Spinach Stir-Fry', slot: 'fiber', tip: 'Eat FIRST! Rich in soluble fiber & micronutrients.' },
  { name: 'Grilled Chicken / Moong Dal', slot: 'protein', tip: 'Eat SECOND! Keeps you full for hours.' },
  { name: 'White Rice / Plain Dosa', slot: 'carb', tip: 'Eat LAST! Always pair with fiber & protein first.' },
];

export default function FreeWellnessToolsPage() {
  // Water Tracker
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const waterGoal = 10;

  // BMI Calculator
  const [heightCm, setHeightCm] = useState(162);
  const [weightKg, setWeightKg] = useState(64);

  // Food Sequencing Mini-Game
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const savedWater = localStorage.getItem('kh_daily_water');
    if (savedWater) setWaterGlasses(Number(savedWater));
  }, []);

  const updateWater = (val: number) => {
    const next = Math.max(0, Math.min(20, val));
    setWaterGlasses(next);
    localStorage.setItem('kh_daily_water', String(next));
  };

  const bmi = useMemo(() => {
    const hM = Math.max(1.2, heightCm / 100);
    return Number((weightKg / (hM * hM)).toFixed(1));
  }, [heightCm, weightKg]);

  const bmiStatus =
    bmi < 18.5
      ? 'Underweight'
      : bmi < 23
      ? 'Healthy (Asian Indian)'
      : bmi < 25
      ? 'Overweight'
      : 'Obese / Metabolic Risk';

  const currentFood = FOOD_QUIZ_ITEMS[quizIndex % FOOD_QUIZ_ITEMS.length];

  const handleGuess = (choice: 'fiber' | 'protein' | 'carb') => {
    if (choice === currentFood.slot) {
      setScore((s) => s + 10);
      setFeedback(`+10 pts! Correct — ${currentFood.tip}`);
    } else {
      setFeedback(`Oops! ${currentFood.name} goes in ${currentFood.slot.toUpperCase()}. ${currentFood.tip}`);
    }
    setTimeout(() => {
      setQuizIndex((i) => i + 1);
      setFeedback(null);
    }, 1400);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
          <Sparkles className="h-3.5 w-3.5" /> Free For Everyone
        </span>
        <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B] sm:text-4xl">
          Daily Wellness Tools &amp; Plate Game
        </h1>
        <p className="mt-1 text-sm text-[#1B3B2B]/70">
          Track water, check BMI, and play our quick 1-2-3 Food Sequencing game every day!
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Water Tracker & Reminder */}
        <section className="wellness-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-bold text-[#1B3B2B] flex items-center gap-2">
              <Droplets className="h-5 w-5 text-blue-500" /> Water Tracker
            </h2>
            <button
              type="button"
              onClick={() => setReminderEnabled((r) => !r)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                reminderEnabled ? 'bg-blue-500 text-white' : 'bg-[#FAF8F5] text-[#1B3B2B]/70 border border-[#1B3B2B]/15'
              }`}
            >
              <Bell className="h-3 w-3" />
              <span>{reminderEnabled ? 'Hourly Alert ON' : 'Enable Reminder'}</span>
            </button>
          </div>

          <div className="text-center space-y-2">
            <p className="font-editorial text-4xl font-bold text-[#1B3B2B]">
              {waterGlasses} <span className="text-base font-normal text-[#1B3B2B]/55">/ {waterGoal} glasses</span>
            </p>
            <div className="h-3 w-full overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-300"
                style={{ width: `${Math.min(100, (waterGlasses / waterGoal) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-[#1B3B2B]/65">≈ {(waterGlasses * 0.25).toFixed(2)} Liters today</p>
          </div>

          <div className="flex justify-center gap-3">
            <button type="button" onClick={() => updateWater(waterGlasses - 1)} className="rounded-full border border-[#1B3B2B]/15 p-3 hover:bg-[#FAF8F5]">
              <Minus className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => updateWater(waterGlasses + 1)} className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#668D2D]">
              <Plus className="h-4 w-4" /> Add 1 Glass
            </button>
            <button type="button" onClick={() => updateWater(0)} className="rounded-full border border-[#1B3B2B]/15 p-3 hover:bg-[#FAF8F5]">
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Free BMI Checker */}
        <section className="wellness-card p-6 space-y-5">
          <h2 className="font-editorial text-xl font-bold text-[#1B3B2B] flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#ED8053]" /> Asian Indian BMI Checker
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-[#1B3B2B]/60">Height (cm)</label>
              <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-sm font-semibold outline-none focus:border-[#ED8053]" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-[#1B3B2B]/60">Weight (kg)</label>
              <input type="number" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-sm font-semibold outline-none focus:border-[#ED8053]" />
            </div>
          </div>

          <div className="rounded-2xl bg-[#1B3B2B] p-5 text-center text-white">
            <p className="text-[11px] uppercase tracking-wider text-white/70">Your BMI</p>
            <p className="font-editorial text-4xl font-bold">{bmi}</p>
            <p className="mt-1 text-xs font-semibold text-[#ED8053]">{bmiStatus}</p>
          </div>
        </section>
      </div>

      {/* Fun 1-2-3 Food Sequencing Nutrition Game */}
      <section className="rounded-[2rem] bg-[#1B3B2B] p-6 text-white shadow-xl sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#ED8053]">
              <Gamepad2 className="h-4 w-4" /> Fun Nutrition Game
            </p>
            <h2 className="font-editorial text-2xl font-bold">
              1-2-3 Plate Sequence Challenge
            </h2>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-[#A7D36B]">
            <Trophy className="h-4 w-4" /> {score} pts
          </div>
        </div>

        <div className="rounded-2xl bg-white/10 p-6 text-center space-y-4">
          <p className="text-xs text-white/75">Which order should you eat this food?</p>
          <p className="font-editorial text-2xl font-bold text-white">{currentFood.name}</p>

          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => handleGuess('fiber')} className="rounded-full bg-[#668D2D] px-5 py-2.5 text-xs font-bold text-white transition hover:scale-105">
              1️⃣ Eat FIRST (Fiber / Veggies)
            </button>
            <button type="button" onClick={() => handleGuess('protein')} className="rounded-full bg-[#ED8053] px-5 py-2.5 text-xs font-bold text-white transition hover:scale-105">
              2️⃣ Eat SECOND (Protein)
            </button>
            <button type="button" onClick={() => handleGuess('carb')} className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#1B3B2B] transition hover:scale-105">
              3️⃣ Eat LAST (Carbs)
            </button>
          </div>

          {feedback && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-[#A7D36B]">
              <CheckCircle2 className="h-4 w-4" /> {feedback}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
