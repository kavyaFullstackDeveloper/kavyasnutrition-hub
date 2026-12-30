'use client';

import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { PAL_ACTIVITY_LEVELS, type ClinicalGoal, type Gender } from '@/lib/clinicalEngine';

export const GOAL_OPTIONS: { value: ClinicalGoal; label: string }[] = [
  { value: 'fat_loss', label: 'Fat Loss (TDEE - 350)' },
  { value: 'diabetes_remission', label: 'Diabetes Remission (TDEE - 350)' },
  { value: 'pcod_fertility', label: 'PCOD / Fertility (TDEE - 350)' },
  { value: 'lactating_mother', label: 'Lactating Mother (TDEE + 300 - 350)' },
  { value: 'postpartum_recovery', label: 'Postpartum Recovery' },
  { value: 'healthy_weight_gain', label: 'Healthy Weight Gain (TDEE + 400)' },
  { value: 'super_gut', label: 'Super Gut & Digestion' },
  { value: 'general_wellness', label: 'General Wellness (Maintenance)' },
];

export const MEDICAL_CONDITION_CHIPS = [
  'Type 2 Diabetes',
  'Prediabetes / High HbA1c',
  'PCOD / PCOS',
  'Thyroid (Hypo)',
  'Hypertension (BP)',
  'Fatty Liver',
  'High Cholesterol',
  'Postpartum / Lactating',
  'Gut / IBS / Bloating',
  'Vitamin D / B12 Deficiency',
];

interface PrimaryProfileTabProps {
  fullName: string;
  setFullName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  age: number;
  setAge: (v: number) => void;
  gender: Gender;
  setGender: (v: Gender) => void;
  heightCm: number;
  setHeightCm: (v: number) => void;
  weightKg: number;
  setWeightKg: (v: number) => void;
  activityFactor: number;
  setActivityFactor: (v: number) => void;
  goal: ClinicalGoal;
  setGoal: (v: ClinicalGoal) => void;
  medicalConditions: string[];
  setMedicalConditions: (v: string[]) => void;
  saving: boolean;
  saveMessage: { type: 'success' | 'error'; text: string } | null;
  onSubmit: (e: React.FormEvent) => void;
}

export default function PrimaryProfileTab({
  fullName,
  setFullName,
  phone,
  setPhone,
  email,
  setEmail,
  age,
  setAge,
  gender,
  setGender,
  heightCm,
  setHeightCm,
  weightKg,
  setWeightKg,
  activityFactor,
  setActivityFactor,
  goal,
  setGoal,
  medicalConditions,
  setMedicalConditions,
  saving,
  saveMessage,
  onSubmit,
}: PrimaryProfileTabProps) {
  const toggleCondition = (condition: string) => {
    if (medicalConditions.includes(condition)) {
      setMedicalConditions(medicalConditions.filter((c) => c !== condition));
    } else {
      setMedicalConditions([...medicalConditions, condition]);
    }
  };

  return (
    <form onSubmit={onSubmit} className="wellness-card p-6 sm:p-8 space-y-5">
      <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
        Personal &amp; Metabolic Details
      </h2>

      {saveMessage && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
            saveMessage.type === 'success'
              ? 'bg-[#668D2D]/10 text-[#1B3B2B]'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {saveMessage.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#668D2D]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{saveMessage.text}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
            Full Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Sravya Reddy"
            className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
            WhatsApp / Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 95535 91993"
            className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          />
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
          Email Address
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@gmail.com"
          className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
            Age (Years)
          </label>
          <input
            type="number"
            min={10}
            max={100}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
            Gender
          </label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as Gender)}
            className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          >
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
            Height (cm)
          </label>
          <input
            type="number"
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
            Weight (kg)
          </label>
          <input
            type="number"
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
            Activity Level (PAL)
          </label>
          <select
            value={activityFactor}
            onChange={(e) => setActivityFactor(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          >
            {PAL_ACTIVITY_LEVELS.map((lvl) => (
              <option key={lvl.factor} value={lvl.factor}>
                {lvl.label} ({lvl.factor}x)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
            Clinical Goal
          </label>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value as ClinicalGoal)}
            className="mt-1 w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
          >
            {GOAL_OPTIONS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
          Medical Conditions
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {MEDICAL_CONDITION_CHIPS.map((condition) => {
            const selected = medicalConditions.includes(condition);
            return (
              <button
                key={condition}
                type="button"
                onClick={() => toggleCondition(condition)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? 'bg-[#1B3B2B] text-white'
                    : 'border border-[#1B3B2B]/15 bg-[#FAF8F5] text-[#1B3B2B]/75 hover:border-[#668D2D]'
                }`}
              >
                {condition}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center justify-center rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#D96A3D] disabled:opacity-60"
      >
        {saving ? 'Saving Profile…' : 'Save & Recalculate Clinical Targets'}
      </button>
    </form>
  );
}
