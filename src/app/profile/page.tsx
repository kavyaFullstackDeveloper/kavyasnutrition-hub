'use client';

import ReviewCallButton from '@/components/ReviewCallButton';

import React, { useEffect, useMemo, useState } from 'react';
import { User, Users, FileText, ShieldCheck } from 'lucide-react';
import {
  calculateClinicalTargets,
  type ClinicalGoal,
  type Gender,
} from '@/lib/clinicalEngine';
import { createClient } from '@/lib/supabase/client';
import AdminBanner from '@/components/profile/AdminBanner';
import PrimaryProfileTab, { GOAL_OPTIONS } from '@/components/profile/PrimaryProfileTab';
import FamilyMembersTab, { type FamilyMember } from '@/components/profile/FamilyMembersTab';
import LabReportsTab, { type LabReport, REPORT_TYPES } from '@/components/profile/LabReportsTab';
import ClinicalBlueprint from '@/components/profile/ClinicalBlueprint';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<'primary' | 'family' | 'labs'>('primary');

  // Primary Profile State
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

  // Family & Lab Reports State
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [labReports, setLabReports] = useState<LabReport[]>([]);
  const [labTitle, setLabTitle] = useState('');
  const [labType, setLabType] = useState(REPORT_TYPES[0]);
  const [labOwnerId, setLabOwnerId] = useState('primary');
  const [uploadingLab, setUploadingLab] = useState(false);

  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Auto-fill real Google / local user details
  useEffect(() => {
    const savedName = localStorage.getItem('kh_user_name');
    const savedEmail = localStorage.getItem('kh_user_email');
    const savedPhone = localStorage.getItem('kh_user_phone');

    if (savedName && savedName !== 'Member') setFullName((prev) => prev || savedName);
    if (savedEmail) setEmail((prev) => prev || savedEmail);
    if (savedPhone) setPhone((prev) => (prev === '+91 ' || !prev ? savedPhone : prev));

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
        diastasisRectiFingers: 0,
      }),
    [age, gender, heightCm, weightKg, activityFactor, goal, medicalConditions]
  );

  const goalLabel = GOAL_OPTIONS.find((g) => g.value === goal)?.label || 'Clinical Goal';

  const handleSavePrimaryProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);

    try {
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

  const handleLabUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLab(true);
    try {
      const ownerName =
        labOwnerId === 'primary'
          ? fullName || 'Primary Profile'
          : familyMembers.find((m) => m.id === labOwnerId)?.fullName || 'Family Member';

      const newReport: LabReport = {
        id: `lab-${Date.now()}`,
        ownerId: labOwnerId,
        ownerName,
        title: labTitle.trim() || file.name.replace(/\.[^/.]+$/, ''),
        reportType: labType,
        fileName: file.name,
        fileUrl: URL.createObjectURL(file),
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
      setSaveMessage({
        type: 'success',
        text: `Lab report "${newReport.title}" added for ${ownerName}.`,
      });
    } finally {
      setUploadingLab(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AdminBanner email={email} />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
            <ShieldCheck className="h-3.5 w-3.5" />
            HIPAA-Inspired Clinical Vault
          </span>
          <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B]">
            Client &amp; Family Profile
          </h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Configure your Mifflin-St Jeor metabolic profile, add family members, and upload
            blood lab reports for your nutritionist.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[#1B3B2B]/10 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab('primary')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'primary' ? 'bg-[#1B3B2B] text-white' : 'text-[#1B3B2B]/70'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>My Profile</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('family')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'family' ? 'bg-[#1B3B2B] text-white' : 'text-[#1B3B2B]/70'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Family ({familyMembers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('labs')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'labs' ? 'bg-[#1B3B2B] text-white' : 'text-[#1B3B2B]/70'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Lab Reports ({labReports.length})</span>
          </button>
        </div>
      </div>
                   
      <div className="mt-4">
  <ReviewCallButton />
</div>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div>
          {activeTab === 'primary' && (
            <PrimaryProfileTab
              fullName={fullName}
              setFullName={setFullName}
              phone={phone}
              setPhone={setPhone}
              email={email}
              setEmail={setEmail}
              age={age}
              setAge={setAge}
              gender={gender}
              setGender={setGender}
              heightCm={heightCm}
              setHeightCm={setHeightCm}
              weightKg={weightKg}
              setWeightKg={setWeightKg}
              activityFactor={activityFactor}
              setActivityFactor={setActivityFactor}
              goal={goal}
              setGoal={setGoal}
              medicalConditions={medicalConditions}
              setMedicalConditions={setMedicalConditions}
              saving={saving}
              saveMessage={saveMessage}
              onSubmit={handleSavePrimaryProfile}
            />
          )}

          {activeTab === 'family' && (
            <FamilyMembersTab
              familyMembers={familyMembers}
              onAdd={(m) => setFamilyMembers((prev) => [...prev, m])}
              onRemove={(id) => {
                setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
                if (labOwnerId === id) setLabOwnerId('primary');
              }}
            />
          )}

          {activeTab === 'labs' && (
            <LabReportsTab
              labReports={labReports}
              familyMembers={familyMembers}
              labTitle={labTitle}
              setLabTitle={setLabTitle}
              labType={labType}
              setLabType={setLabType}
              labOwnerId={labOwnerId}
              setLabOwnerId={setLabOwnerId}
              uploadingLab={uploadingLab}
              onUpload={handleLabUpload}
            />
          )}
        </div>

        <ClinicalBlueprint
          dailyCalories={targets.dailyCalories}
          bmi={targets.bmi}
          bmiCategory={targets.bmiCategory}
          bmr={targets.bmr}
          tdee={targets.tdee}
          fiberGrams={targets.fiberGrams}
          carbsGrams={targets.carbsGrams}
          proteinGrams={targets.proteinGrams}
          fatGrams={targets.fatGrams}
          goalLabel={goalLabel}
        />
      </div>
    </div>
  );
}
