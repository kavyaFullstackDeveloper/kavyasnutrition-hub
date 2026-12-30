'use client';

import React from 'react';

interface ClinicalBlueprintProps {
  dailyCalories: number;
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  fiberGrams: number;
  carbsGrams: number;
  proteinGrams: number;
  fatGrams: number;
  goalLabel: string;
  protocols?: string[];
}

export default function ClinicalBlueprint({
  dailyCalories,
  bmi,
  bmiCategory,
  bmr,
  tdee,
  fiberGrams,
  carbsGrams,
  proteinGrams,
  fatGrams,
  goalLabel,
  protocols = ['40:30:30 Macro Rule', '30g Daily Fiber'],
}: ClinicalBlueprintProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-[#1B3B2B] p-6 text-white shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
          Live Clinical Blueprint
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-editorial text-4xl font-bold">{dailyCalories}</span>
            <span className="ml-1.5 text-sm text-white/75">kcal / day</span>
          </div>
          <span className="rounded-full bg-[#668D2D] px-3 py-1 text-xs font-semibold text-white">
            BMI {bmi} · {bmiCategory}
          </span>
        </div>
        <p className="mt-1 text-xs text-white/70">{goalLabel}</p>

        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-center">
          <div>
            <p className="text-[10px] uppercase text-white/50">BMR</p>
            <p className="text-base font-bold">{bmr}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-white/50">TDEE</p>
            <p className="text-base font-bold">{tdee}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-white/50">Fiber</p>
            <p className="text-base font-bold text-[#ED8053]">{fiberGrams}g</p>
          </div>
        </div>
      </div>

      <div className="wellness-card p-6 space-y-4">
        <h3 className="font-editorial text-lg font-bold text-[#1B3B2B]">
          40 : 30 : 30 Daily Targets
        </h3>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl bg-[#FAF8F5] p-3">
            <p className="text-[10px] font-semibold uppercase text-[#1B3B2B]/60">Carbs (40%)</p>
            <p className="mt-1 text-lg font-bold text-[#1B3B2B]">{carbsGrams}g</p>
          </div>
          <div className="rounded-2xl bg-[#ED8053]/10 p-3">
            <p className="text-[10px] font-semibold uppercase text-[#D96A3D]">Protein (30%)</p>
            <p className="mt-1 text-lg font-bold text-[#D96A3D]">{proteinGrams}g</p>
          </div>
          <div className="rounded-2xl bg-[#668D2D]/10 p-3">
            <p className="text-[10px] font-semibold uppercase text-[#668D2D]">Fat (30%)</p>
            <p className="mt-1 text-lg font-bold text-[#668D2D]">{fatGrams}g</p>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B3B2B]/50">
            Active Clinical Protocols
          </p>
          <div className="flex flex-wrap gap-1.5">
            {protocols.map((p) => (
              <span
                key={p}
                className="rounded-full bg-[#668D2D]/10 px-3 py-1 text-[11px] font-semibold text-[#1B3B2B]"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
