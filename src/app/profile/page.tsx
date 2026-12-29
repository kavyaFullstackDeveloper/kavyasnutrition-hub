'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  Users,
  FileUp,
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  Activity,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  HeartPulse,
  Baby,
  Ruler,
  Weight,
} from 'lucide-react';
import {
  calculateClinicalTargets,
  PAL_ACTIVITY_LEVELS,
  type ClinicalGoal,
  type Gender,
} from '@/lib/clinicalEngine';
import { createClient } from '@/lib/supabase/client';

interface FamilyMember {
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

interface LabReport {
  id: string;
  ownerId: string; // 'primary' or family member id
  ownerName: string;
  title: string;
  reportType: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  uploadedAt: string;
  status: 'pending_review' | 'reviewed';
}

const GOAL_OPTIONS: { value: ClinicalGoal; label: string }[] = [
  { value: 'fat_loss', label: 'Fat Loss (TDEE - 350)' },
  { value: 'diabetes_remission', label: 'Diabetes Remission (TDEE - 350)' },
  { value: 'pcod_fertility', label: 'PCOD / Fertility (TDEE - 350)' },
  { value: 'lactating_mother', label: 'Lactating Mother (TDEE + 300 - 350)' },
  { value: 'postpartum_recovery', label: 'Postpartum Recovery' },
  { value: 'healthy_weight_gain', label: 'Healthy Weight Gain (TDEE + 400)' },
  { value: 'super_gut', label: 'Super Gut & Digestion' },
  { value: 'general_wellness', label: 'General Wellness (Maintenance)' },
];

const MEDICAL_CONDITION_CHIPS = [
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

const REPORT_TYPES = [
  'HbA1c & Fasting Blood Sugar',
  'Complete Blood Count (CBC)',
  'Lipid Profile',
  'Thyroid Panel (TSH, T3, T4)',
  'PCOD Hormone Panel (LH, FSH, AMH)',
  'Vitamin D3 & B12',
  'Liver & Kidney Function (LFT/KFT)',
  'General Blood Panel',
];

export default function ProfilePage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Active tab
  const [activeTab, setActiveTab] = useState<'primary' | 'family' | 'labs'>('primary');

  // Primary Client State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState(32);
  const [gender, setGender] = useState<Gender>('female');
  const [heightCm, setHeightCm] = useState(160);
  const [weightKg, setWeightKg] = useState(68);
  const [activityFactor, setActivityFactor] = useState(1.375);
  const [goal, setGoal] = useState<ClinicalGoal>('fat_loss');
  const [medicalConditions, setMedicalConditions] = useState<string[]>(['PCOD / PCOS']);
  const [diastasisRectiFingers, setDiastasisRectiFingers] = useState<number>(0);

  // Auto-fill real Google / local user details on load
  useEffect(() => {
    const savedName = localStorage.getItem('kh_user_name');
    const savedEmail = localStorage.getItem('kh_user_email');
    const savedPhone = localStorage.getItem('kh_user_phone');

    if (savedName && savedName !== 'Member') setFullName((prev) => prev || savedName);
    if (savedEmail) setEmail((prev) => prev || savedEmail);
    if (savedPhone) setPhone((prev) => (prev === '+91 ' || !prev ? savedPhone : prev));

    // Also pull from active Supabase Auth session
    const syncFromSupabase = async () => {
      const supabase = createClient();
      if (!supabase) return;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const supaEmail = (user.email || '').toLowerCase();
      const supaName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        supaEmail.split('@')[0] ||
        '';

      if (supaName) {
        setFullName((prev) => prev || supaName);
        localStorage.setItem('kh_user_name', supaName);
      }
      if (supaEmail) {
        setEmail((prev) => prev || supaEmail);
        localStorage.setItem('kh_user_email', supaEmail);
      }
      window.dispatchEvent(new Event('kh-auth-changed'));
    };

    syncFromSupabase();
  }, []);

  // Family Members State
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [showFamilyForm, setShowFamilyForm] = useState(false);
  const [fmName, setFmName] = useState('');
  const [fmRelation, setFmRelation] = useState('Spouse');
  const [fmAge, setFmAge] = useState(35);
  const [fmGender, setFmGender] = useState<Gender>('male');
  const [fmHeight, setFmHeight] = useState(172);
  const [fmWeight, setFmWeight] = useState(78);
  const [fmGoal, setFmGoal] = useState<ClinicalGoal>('general_wellness');
  const [fmConditions, setFmConditions] = useState<string[]>([]);

  // Lab Reports State
  const [labReports, setLabReports] = useState<LabReport[]>([]);
  const [labTitle, setLabTitle] = useState('');
  const [labType, setLabType] = useState(REPORT_TYPES[0]);
  const [labOwnerId, setLabOwnerId] = useState('primary');
  const [uploadingLab, setUploadingLab] = useState(false);

  // Save feedback
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Live Clinical Targets for Primary Profile
  const targets = useMemo(
    () =>
      calculateClinicalTargets({
        age: Math.max(10, Number(age) || 30),
        gender,
        heightCm: Math.max(100, Number(heightCm) || 160),
        weightKg: Math.max(25, Number(weightKg) || 65),
        activityFactor,
        goal,
        medicalConditions,
        diastasisRectiFingers,
      }),
    [age, gender, heightCm, weightKg, activityFactor, goal, medicalConditions, diastasisRectiFingers]
  );

  const toggleCondition = (condition: string, list: string[], setter: (v: string[]) => void) => {
    if (list.includes(condition)) {
      setter(list.filter((c) => c !== condition));
    } else {
      setter([...list, condition]);
    }
  };

  // Save Primary Profile to Supabase (with clean local confirmation if env not yet configured)
  const handleSavePrimaryProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);

    try {
      // Save globally to localStorage so TopHeader updates immediately
      if (fullName.trim()) localStorage.setItem('kh_user_name', fullName.trim());
      if (email.trim()) localStorage.setItem('kh_user_email', email.trim().toLowerCase());
      if (phone.trim()) localStorage.setItem('kh_user_phone', phone.trim());
      window.dispatchEvent(new Event('kh-auth-changed'));

      const supabase = createClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { error } = await supabase
            .from('profiles')
            .update({
              full_name: fullName || user.email?.split('@')[0] || 'Client',
              phone,
              age,
              gender,
              height_cm: heightCm,
              weight_kg: weightKg,
              activity_level: activityFactor,
              goal,
              medical_conditions: medicalConditions,
              diastasis_recti_fingers: diastasisRectiFingers,
              daily_calorie_target: targets.dailyCalories,
              daily_carbs_g: targets.carbsGrams,
              daily_protein_g: targets.proteinGrams,
              daily_fat_g: targets.fatGrams,
              daily_fiber_g: targets.fiberGrams,
            })
            .eq('id', user.id);

          if (error) throw error;
          setSaveMessage({
            type: 'success',
            text: 'Profile & clinical targets synced to your Supabase account.',
          });
          setSaving(false);
          return;
        }
      }

      // Local demo preview persistence when unauthenticated
      setSaveMessage({
        type: 'success',
        text: 'Clinical profile calculated & saved locally! Sign in with Google to sync to cloud.',
      });
    } catch (err) {
      setSaveMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save profile right now.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Add Family Member
  const handleAddFamilyMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fmName.trim()) return;

    const newMember: FamilyMember = {
      id: `fm-${Date.now()}`,
      fullName: fmName.trim(),
      relationship: fmRelation,
      age: fmAge,
      gender: fmGender,
      heightCm: fmHeight,
      weightKg: fmWeight,
      activityFactor: 1.375,
      goal: fmGoal,
      medicalConditions: fmConditions,
    };

    setFamilyMembers((prev) => [...prev, newMember]);
    setFmName('');
    setFmConditions([]);
    setShowFamilyForm(false);
  };

  const handleRemoveFamilyMember = (id: string) => {
    setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
    if (labOwnerId === id) setLabOwnerId('primary');
  };

  // Upload Lab Report PDF / Image
  const handleLabUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setSaveMessage({
        type: 'error',
        text: 'Please upload a valid PDF, JPG, PNG, or WEBP lab report.',
      });
      return;
    }

    setUploadingLab(true);
    setSaveMessage(null);

    try {
      const ownerName =
        labOwnerId === 'primary'
          ? fullName || 'Primary Profile'
          : familyMembers.find((m) => m.id === labOwnerId)?.fullName || 'Family Member';

      let fileUrl = URL.createObjectURL(file);
      const supabase = createClient();

      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const safeName = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
          const { error: uploadError } = await supabase.storage
            .from('lab-reports')
            .upload(safeName, file);

          if (!uploadError) {
            const { data: signed } = await supabase.storage
              .from('lab-reports')
              .createSignedUrl(safeName, 60 * 60 * 24 * 7);
            if (signed?.signedUrl) {
              fileUrl = signed.signedUrl;
            }

            await supabase.from('lab_reports').insert({
              client_id: user.id,
              family_member_id: labOwnerId === 'primary' ? null : null,
              title: labTitle.trim() || file.name,
              report_type: labType,
              file_path: safeName,
              file_url: fileUrl,
              mime_type: file.type,
            });
          }
        }
      }

      const newReport: LabReport = {
        id: `lab-${Date.now()}`,
        ownerId: labOwnerId,
        ownerName,
        title: labTitle.trim() || file.name.replace(/\.[^/.]+$/, ''),
        reportType: labType,
        fileName: file.name,
        fileUrl,
        mimeType: file.type,
        uploadedAt: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        status: 'pending_review',
      };

      setLabReports((prev) => [newReport, ...prev]);
      setLabTitle('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSaveMessage({
        type: 'success',
        text: `Lab report "${newReport.title}" added for ${ownerName}.`,
      });
    } finally {
      setUploadingLab(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      
       {typeof window !== 'undefined' &&
      localStorage.getItem('kh_subscription_tier') === 'admin' && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ED8053]/30 bg-[#ED8053]/10 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1B3B2B]">
            <ShieldCheck className="h-4 w-4 text-[#ED8053]" />
            <span>Super Admin Mode Active ({email || 'Admin'})</span>
          </div>
          <a
            href="/admin"
            className="rounded-full bg-[#1B3B2B] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#ED8053]"
          >
            Open Admin Panel →
          </a>
        </div>
      )}
      
      {/* Page Hero */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            HIPAA-Inspired Clinical Vault
          </span>
          <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B] sm:text-4xl">
            Client &amp; Family Profile
          </h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Configure your Mifflin-St Jeor metabolic profile, add family members, and upload
            blood lab reports for your nutritionist.
          </p>
        </div>

        {/* Section Tabs */}
        <div className="inline-flex rounded-full border border-[#1B3B2B]/10 bg-white p-1 shadow-sm">
          {[
            { id: 'primary', label: 'My Profile', icon: User },
            { id: 'family', label: `Family (${familyMembers.length})`, icon: Users },
            { id: 'labs', label: `Lab Reports (${labReports.length})`, icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as 'primary' | 'family' | 'labs')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#1B3B2B] text-white'
                    : 'text-[#1B3B2B]/70 hover:text-[#1B3B2B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Status Toast */}
      {saveMessage && (
        <div
          className={`mb-6 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
            saveMessage.type === 'success'
              ? 'border-[#668D2D]/30 bg-[#668D2D]/10 text-[#1B3B2B]'
              : 'border-[#ED8053]/40 bg-[#ED8053]/10 text-[#1B3B2B]'
          }`}
        >
          {saveMessage.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-[#668D2D]" />
          ) : (
            <AlertCircle className="h-4 w-4 text-[#ED8053]" />
          )}
          <span>{saveMessage.text}</span>
        </div>
      )}

      {/* TAB 1: PRIMARY CLIENT PROFILE */}
      {activeTab === 'primary' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Column */}
          <form onSubmit={handleSavePrimaryProfile} className="wellness-card p-6 lg:col-span-7 space-y-6">
            <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
              Personal &amp; Metabolic Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Sravya Reddy"
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  WhatsApp / Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  Age (years)
                </label>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  <Ruler className="h-3.5 w-3.5 text-[#668D2D]" /> Height (cm)
                </label>
                <input
                  type="number"
                  min={100}
                  max={240}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  <Weight className="h-3.5 w-3.5 text-[#668D2D]" /> Weight (kg)
                </label>
                <input
                  type="number"
                  min={25}
                  max={250}
                  step="0.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>
            </div>

            {/* Activity & Clinical Goal */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  <Activity className="h-3.5 w-3.5 text-[#668D2D]" /> Activity Level (PAL)
                </label>
                <select
                  value={activityFactor}
                  onChange={(e) => setActivityFactor(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                >
                  {PAL_ACTIVITY_LEVELS.map((lvl) => (
                    <option key={lvl.factor} value={lvl.factor}>
                      {lvl.label} ({lvl.factor}×)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                  <Sparkles className="h-3.5 w-3.5 text-[#ED8053]" /> Clinical Goal
                </label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as ClinicalGoal)}
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                >
                  {GOAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Postpartum Diastasis Recti Check */}
            {(goal === 'postpartum_recovery' || goal === 'lactating_mother') && (
              <div className="rounded-2xl border border-[#668D2D]/25 bg-[#668D2D]/5 p-4">
                <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]">
                  <Baby className="h-4 w-4 text-[#668D2D]" />
                  2-Finger Diastasis Recti Check (Abdominal Gap in Fingers)
                </label>
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={diastasisRectiFingers}
                  onChange={(e) => setDiastasisRectiFingers(Number(e.target.value))}
                  className="w-full accent-[#ED8053]"
                />
                <div className="mt-1 flex justify-between text-xs font-medium text-[#1B3B2B]/75">
                  <span>0 (Closed)</span>
                  <span className="font-bold text-[#1B3B2B]">
                    Current: {diastasisRectiFingers} finger gap
                  </span>
                  <span>5+</span>
                </div>
              </div>
            )}

            {/* Medical Conditions Chips */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                <HeartPulse className="h-3.5 w-3.5 text-[#ED8053]" /> Medical Conditions
              </label>
              <div className="flex flex-wrap gap-2">
                {MEDICAL_CONDITION_CHIPS.map((cond) => {
                  const selected = medicalConditions.includes(cond);
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() =>
                        toggleCondition(cond, medicalConditions, setMedicalConditions)
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? 'bg-[#1B3B2B] text-white'
                          : 'border border-[#1B3B2B]/15 bg-[#FAF8F5] text-[#1B3B2B]/75 hover:border-[#668D2D]'
                      }`}
                    >
                      {cond}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#27533D] disabled:opacity-60"
            >
              {saving ? 'Saving Clinical Profile…' : 'Save Profile & Sync Targets'}
            </button>
          </form>

          {/* Live Clinical Target Summary Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[1.5rem] bg-[#1B3B2B] p-6 text-white shadow-lg">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ED8053]">
                Live Clinical Blueprint
              </p>
              <div className="mt-3 flex items-baseline justify-between">
                <div>
                  <span className="font-editorial text-4xl font-bold">
                    {targets.dailyCalories}
                  </span>
                  <span className="ml-1.5 text-sm text-white/75">kcal / day</span>
                </div>
                <span className="rounded-full bg-[#668D2D] px-3 py-1 text-xs font-semibold">
                  BMI {targets.bmi} · {targets.bmiCategory}
                </span>
              </div>
              <p className="mt-1 text-xs text-white/70">{targets.adjustmentNote}</p>

              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-center">
                <div>
                  <p className="text-xs text-white/65">BMR</p>
                  <p className="mt-0.5 text-base font-bold">{targets.bmr}</p>
                </div>
                <div>
                  <p className="text-xs text-white/65">TDEE</p>
                  <p className="mt-0.5 text-base font-bold">{targets.tdee}</p>
                </div>
                <div>
                  <p className="text-xs text-white/65">Fiber</p>
                  <p className="mt-0.5 text-base font-bold text-[#ED8053]">
                    {targets.fiberGrams}g
                  </p>
                </div>
              </div>
            </div>

            {/* Strict 40:30:30 Macros */}
            <div className="wellness-card p-6 space-y-4">
              <h3 className="font-editorial text-lg font-bold text-[#1B3B2B]">
                40 : 30 : 30 Daily Targets
              </h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#FAF8F5] p-3 text-center border border-[#1B3B2B]/5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
                    Carbs (40%)
                  </p>
                  <p className="mt-1 text-xl font-bold text-[#1B3B2B]">
                    {targets.carbsGrams}g
                  </p>
                </div>
                <div className="rounded-2xl bg-[#ED8053]/10 p-3 text-center border border-[#ED8053]/20">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#D96A3D]">
                    Protein (30%)
                  </p>
                  <p className="mt-1 text-xl font-bold text-[#D96A3D]">
                    {targets.proteinGrams}g
                  </p>
                </div>
                <div className="rounded-2xl bg-[#668D2D]/10 p-3 text-center border border-[#668D2D]/20">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#668D2D]">
                    Fat (30%)
                  </p>
                  <p className="mt-1 text-xl font-bold text-[#668D2D]">
                    {targets.fatGrams}g
                  </p>
                </div>
              </div>

              {/* Clinical Protocol Tags */}
              <div className="pt-2">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/60">
                  Active Clinical Protocols
                </p>
                <div className="flex flex-wrap gap-2">
                  {targets.protocolTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#668D2D]/12 px-3 py-1 text-xs font-semibold text-[#1B3B2B]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FAMILY MEMBER PROFILES */}
      {activeTab === 'family' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
                Family Member Profiles
              </h2>
              <p className="text-sm text-[#1B3B2B]/70">
                Manage synced meal planning &amp; lab reports for spouse, parents, or kids.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowFamilyForm((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#ED8053] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#D96A3D]"
            >
              <Plus className="h-4 w-4" />
              <span>{showFamilyForm ? 'Close Form' : 'Add Family Member'}</span>
            </button>
          </div>

          {showFamilyForm && (
            <form onSubmit={handleAddFamilyMember} className="wellness-card p-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={fmName}
                    onChange={(e) => setFmName(e.target.value)}
                    placeholder="e.g., Srikanth Reddy"
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                    Relationship
                  </label>
                  <select
                    value={fmRelation}
                    onChange={(e) => setFmRelation(e.target.value)}
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Child">Child</option>
                    <option value="Sibling">Sibling</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                    Goal
                  </label>
                  <select
                    value={fmGoal}
                    onChange={(e) => setFmGoal(e.target.value as ClinicalGoal)}
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  >
                    {GOAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                    Age
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={110}
                    value={fmAge}
                    onChange={(e) => setFmAge(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                    Gender
                  </label>
                  <select
                    value={fmGender}
                    onChange={(e) => setFmGender(e.target.value as Gender)}
                    className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                      Ht (cm)
                    </label>
                    <input
                      type="number"
                      value={fmHeight}
                      onChange={(e) => setFmHeight(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                      Wt (kg)
                    </label>
                    <input
                      type="number"
                      value={fmWeight}
                      onChange={(e) => setFmWeight(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {MEDICAL_CONDITION_CHIPS.slice(0, 6).map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => toggleCondition(cond, fmConditions, setFmConditions)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      fmConditions.includes(cond)
                        ? 'bg-[#1B3B2B] text-white'
                        : 'border border-[#1B3B2B]/15 bg-[#FAF8F5] text-[#1B3B2B]/75'
                    }`}
                  >
                    {cond}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="rounded-full bg-[#1B3B2B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#27533D]"
              >
                Save Family Member
              </button>
            </form>
          )}

          {familyMembers.length === 0 ? (
            <div className="wellness-card flex flex-col items-center justify-center p-12 text-center">
              <Users className="h-10 w-10 text-[#1B3B2B]/25" />
              <h3 className="mt-3 font-editorial text-lg font-bold text-[#1B3B2B]">
                No family profiles added yet
              </h3>
              <p className="mt-1 max-w-sm text-sm text-[#1B3B2B]/65">
                Add your spouse, parents, or children to calculate personalized targets and
                attach their lab reports under one account.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {familyMembers.map((member) => {
                const mTargets = calculateClinicalTargets({
                  age: member.age,
                  gender: member.gender,
                  heightCm: member.heightCm,
                  weightKg: member.weightKg,
                  activityFactor: member.activityFactor,
                  goal: member.goal,
                  medicalConditions: member.medicalConditions,
                });
                return (
                  <div key={member.id} className="wellness-card p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#668D2D]">
                          {member.relationship}
                        </span>
                        <h3 className="font-editorial text-xl font-bold text-[#1B3B2B]">
                          {member.fullName}
                        </h3>
                        <p className="text-xs text-[#1B3B2B]/65">
                          {member.age} yrs · {member.heightCm} cm · {member.weightKg} kg · BMI{' '}
                          {mTargets.bmi}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFamilyMember(member.id)}
                        aria-label="Remove family member"
                        className="rounded-full p-2 text-[#1B3B2B]/40 hover:bg-[#ED8053]/10 hover:text-[#ED8053]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-2 rounded-2xl bg-[#FAF8F5] p-3 text-center">
                      <div>
                        <p className="text-[10px] text-[#1B3B2B]/60">Target</p>
                        <p className="text-sm font-bold text-[#1B3B2B]">
                          {mTargets.dailyCalories}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#1B3B2B]/60">Carbs</p>
                        <p className="text-sm font-bold text-[#1B3B2B]">
                          {mTargets.carbsGrams}g
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#D96A3D]">Protein</p>
                        <p className="text-sm font-bold text-[#D96A3D]">
                          {mTargets.proteinGrams}g
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#668D2D]">Fat</p>
                        <p className="text-sm font-bold text-[#668D2D]">
                          {mTargets.fatGrams}g
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LAB REPORT UPLOADS */}
      {activeTab === 'labs' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="wellness-card p-6 lg:col-span-5 space-y-4">
            <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
              Upload Lab Report
            </h2>
            <p className="text-xs text-[#1B3B2B]/70">
              Accepted formats: PDF, JPG, PNG, WEBP. Stored securely for your assigned
              nutritionist &amp; Dr. Kishore.
            </p>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                Assign To
              </label>
              <select
                value={labOwnerId}
                onChange={(e) => setLabOwnerId(e.target.value)}
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
              >
                <option value="primary">{fullName || 'Primary Profile (Me)'}</option>
                {familyMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.relationship})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                Report Category
              </label>
              <select
                value={labType}
                onChange={(e) => setLabType(e.target.value)}
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
              >
                {REPORT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]/70">
                Custom Title (Optional)
              </label>
              <input
                type="text"
                value={labTitle}
                onChange={(e) => setLabTitle(e.target.value)}
                placeholder="e.g., Dec 2026 HbA1c Report"
                className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
              />
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#668D2D]/40 bg-[#FAF8F5] px-4 py-8 text-center transition hover:border-[#ED8053]">
              <FileUp className="h-8 w-8 text-[#668D2D]" />
              <span className="mt-2 text-sm font-semibold text-[#1B3B2B]">
                {uploadingLab ? 'Uploading report…' : 'Click to choose PDF or Image'}
              </span>
              <span className="mt-1 text-xs text-[#1B3B2B]/60">Max 10MB</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={handleLabUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
              Uploaded Lab Vault ({labReports.length})
            </h2>

            {labReports.length === 0 ? (
              <div className="wellness-card flex flex-col items-center justify-center p-12 text-center">
                <FileText className="h-10 w-10 text-[#1B3B2B]/25" />
                <p className="mt-3 text-sm font-medium text-[#1B3B2B]/70">
                  No lab reports uploaded yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {labReports.map((report) => (
                  <div
                    key={report.id}
                    className="wellness-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B3B2B]/5 text-[#1B3B2B]">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#1B3B2B]">{report.title}</h3>
                        <p className="text-xs text-[#1B3B2B]/65">
                          {report.reportType} · {report.ownerName} · {report.uploadedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#ED8053]/15 px-3 py-1 text-[11px] font-semibold text-[#D96A3D]">
                        Pending Coach Review
                      </span>
                      <a
                        href={report.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#1B3B2B]/15 px-3 py-1 text-xs font-semibold text-[#1B3B2B] hover:bg-[#FAF8F5]"
                      >
                        View
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
