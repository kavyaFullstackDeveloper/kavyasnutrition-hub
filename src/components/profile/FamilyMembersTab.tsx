'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import type { ClinicalGoal, Gender } from '@/lib/clinicalEngine';

export interface FamilyMember {
  id: string;
  fullName: string;
  relationship: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityFactor: number;
  goal: ClinicalGoal;
  medicalConditions: string[];
}

interface FamilyMembersTabProps {
  familyMembers: FamilyMember[];
  onAdd: (member: FamilyMember) => void;
  onRemove: (id: string) => void;
}

export default function FamilyMembersTab({
  familyMembers,
  onAdd,
  onRemove,
}: FamilyMembersTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [fmName, setFmName] = useState('');
  const [fmRelation, setFmRelation] = useState('Spouse');
  const [fmAge, setFmAge] = useState(35);
  const [fmGender, setFmGender] = useState<Gender>('male');
  const [fmHeight, setFmHeight] = useState(172);
  const [fmWeight, setFmWeight] = useState(78);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fmName.trim()) return;
    onAdd({
      id: `fm-${Date.now()}`,
      fullName: fmName.trim(),
      relationship: fmRelation,
      age: fmAge,
      gender: fmGender,
      heightCm: fmHeight,
      weightKg: fmWeight,
      activityFactor: 1.375,
      goal: 'general_wellness',
      medicalConditions: [],
    });
    setFmName('');
    setShowForm(false);
  };

  return (
    <div className="wellness-card p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
            Family Members
          </h2>
          <p className="text-xs text-[#1B3B2B]/65">
            Add 1 allowed family member or friend to manage profiles &amp; lab reports.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#ED8053]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Member</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#1B3B2B]/10 bg-[#FAF8F5] p-4 grid gap-3 sm:grid-cols-3"
        >
          <input
            required
            type="text"
            value={fmName}
            onChange={(e) => setFmName(e.target.value)}
            placeholder="Member Full Name"
            className="rounded-xl border border-[#1B3B2B]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
          />
          <input
            type="text"
            value={fmRelation}
            onChange={(e) => setFmRelation(e.target.value)}
            placeholder="Relationship (e.g., Spouse)"
            className="rounded-xl border border-[#1B3B2B]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
          />
          <input
            type="number"
            value={fmAge}
            onChange={(e) => setFmAge(Number(e.target.value))}
            placeholder="Age"
            className="rounded-xl border border-[#1B3B2B]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
          />
          <select
            value={fmGender}
            onChange={(e) => setFmGender(e.target.value as Gender)}
            className="rounded-xl border border-[#1B3B2B]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
          >
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
          <input
            type="number"
            value={fmHeight}
            onChange={(e) => setFmHeight(Number(e.target.value))}
            placeholder="Height (cm)"
            className="rounded-xl border border-[#1B3B2B]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
          />
          <input
            type="number"
            value={fmWeight}
            onChange={(e) => setFmWeight(Number(e.target.value))}
            placeholder="Weight (kg)"
            className="rounded-xl border border-[#1B3B2B]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
          />
          <button
            type="submit"
            className="sm:col-span-3 rounded-full bg-[#668D2D] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#1B3B2B]"
          >
            Save Family Member
          </button>
        </form>
      )}

      {familyMembers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#1B3B2B]/15 py-10 text-center text-xs text-[#1B3B2B]/60">
          <Users className="mx-auto mb-2 h-6 w-6 text-[#668D2D]/60" />
          No family members added yet.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {familyMembers.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-2xl border border-[#1B3B2B]/10 bg-[#FAF8F5] p-4"
            >
              <div>
                <p className="text-sm font-bold text-[#1B3B2B]">{m.fullName}</p>
                <p className="text-xs text-[#1B3B2B]/65">
                  {m.relationship} · {m.age} yrs · {m.heightCm} cm · {m.weightKg} kg
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(m.id)}
                className="rounded-full p-2 text-red-500 transition hover:bg-red-50"
                title="Remove member"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
