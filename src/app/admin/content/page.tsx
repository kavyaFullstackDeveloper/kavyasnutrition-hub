'use client';

import { useState, FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';
import { BookOpen, Utensils, Dumbbell, UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react';

type TabKey = 'learn' | 'recipes' | 'fitness';

function toSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Date.now().toString().slice(-4)
  );
}

export default function AdminContentCMS() {
  const supabase = createClient();
  const [activeTab, setActiveTab] = useState<TabKey>('learn');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // ---------- 1. LEARN HUB STATE ----------
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState('Diabetes');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artIsPro, setArtIsPro] = useState(false);
  const [artCoverFile, setArtCoverFile] = useState<File | null>(null);
  const [artPdfFile, setArtPdfFile] = useState<File | null>(null);

  // ---------- 2. RECIPES STATE ----------
  const [recTitle, setRecTitle] = useState('');
  const [recCategory, setRecCategory] = useState('Lunch');
  const [recPrepTime, setRecPrepTime] = useState('15');
  const [recCalories, setRecCalories] = useState('');
  const [recProtein, setRecProtein] = useState('');
  const [recCarbs, setRecCarbs] = useState('');
  const [recFat, setRecFat] = useState('');
  const [recFiber, setRecFiber] = useState('');
  const [recIngredientsText, setRecIngredientsText] = useState('');
  const [recStepsText, setRecStepsText] = useState('');
  const [recSequencingTip, setRecSequencingTip] = useState('');
  const [recIsPro, setRecIsPro] = useState(false);
  const [recImageFile, setRecImageFile] = useState<File | null>(null);

  // ---------- 3. FITNESS STATE ----------
  const [fitTitle, setFitTitle] = useState('');
  const [fitCategory, setFitCategory] = useState('Home Strength');
  const [fitMuscle, setFitMuscle] = useState('');
  const [fitMediaType, setFitMediaType] = useState<'gif' | 'video' | 'youtube'>('gif');
  const [fitMediaUrl, setFitMediaUrl] = useState('');
  const [fitMediaFile, setFitMediaFile] = useState<File | null>(null);
  const [fitSets, setFitSets] = useState('3 Sets');
  const [fitReps, setFitReps] = useState('12 Reps');
  const [fitRest, setFitRest] = useState('45');
  const [fitDifficulty, setFitDifficulty] = useState('Beginner');
  const [fitInstructions, setFitInstructions] = useState('');
  const [fitIsPro, setFitIsPro] = useState(false);

  async function uploadFile(bucket: string, file: File): Promise<string> {
    if (!supabase) throw new Error('Supabase is not initialized.');
    const ext = file.name.split('.').pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw error;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  // ---------- HANDLERS ----------
  async function handlePublishArticle(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      if (!supabase) throw new Error('Supabase is not initialized.');
      const cover_image_url = artCoverFile ? await uploadFile('learn-media', artCoverFile) : null;
      const pdf_url = artPdfFile ? await uploadFile('learn-media', artPdfFile) : null;

      const { error } = await supabase.from('articles').insert({
        title: artTitle.trim(),
        slug: toSlug(artTitle),
        category: artCategory,
        summary: artSummary.trim() || null,
        content: artContent.trim(),
        cover_image_url,
        pdf_url,
        is_pro: artIsPro,
        is_published: true,
      });

      if (error) throw error;
      setStatus({ type: 'success', msg: 'Article published to Learn Hub!' });
      setArtTitle('');
      setArtSummary('');
      setArtContent('');
      setArtCoverFile(null);
      setArtPdfFile(null);
      setArtIsPro(false);
    } catch (err: any) {
      setStatus({ type: 'error', msg: err?.message || 'Failed to publish article.' });
    } finally {
      setLoading(false);
    }
  }

  async function handlePublishRecipe(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      if (!supabase) throw new Error('Supabase is not initialized.');
      const image_url = recImageFile ? await uploadFile('recipe-images', recImageFile) : null;

      const ingredients = recIngredientsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [item, weight] = line.split('|').map((s) => s.trim());
          return { item: item || line, weight: weight || '' };
        });

      const steps = recStepsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const { error } = await supabase.from('recipes').insert({
        title: recTitle.trim(),
        slug: toSlug(recTitle),
        category: recCategory,
        image_url,
        prep_time_mins: Number(recPrepTime) || 15,
        calories: recCalories ? Number(recCalories) : null,
        protein_g: recProtein ? Number(recProtein) : null,
        carbs_g: recCarbs ? Number(recCarbs) : null,
        fat_g: recFat ? Number(recFat) : null,
        fiber_g: recFiber ? Number(recFiber) : null,
        ingredients,
        steps,
        sequencing_tip: recSequencingTip.trim() || null,
        is_pro: recIsPro,
        is_published: true,
      });

      if (error) throw error;
      setStatus({ type: 'success', msg: 'Recipe published!' });
      setRecTitle('');
      setRecCalories('');
      setRecProtein('');
      setRecCarbs('');
      setRecFat('');
      setRecFiber('');
      setRecIngredientsText('');
      setRecStepsText('');
      setRecSequencingTip('');
      setRecImageFile(null);
      setRecIsPro(false);
    } catch (err: any) {
      setStatus({ type: 'error', msg: err?.message || 'Failed to publish recipe.' });
    } finally {
      setLoading(false);
    }
  }

  async function handlePublishWorkout(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      if (!supabase) throw new Error('Supabase is not initialized.');
      let finalUrl = fitMediaUrl.trim();
      if (fitMediaFile) {
        finalUrl = await uploadFile('fitness-clips', fitMediaFile);
      }
      if (!finalUrl) {
        throw new Error('Please upload a GIF/video clip or paste a media URL.');
      }

      const { error } = await supabase.from('workouts').insert({
        title: fitTitle.trim(),
        category: fitCategory,
        target_muscle: fitMuscle.trim() || null,
        media_url: finalUrl,
        media_type: fitMediaType,
        sets: fitSets.trim(),
        reps: fitReps.trim(),
        rest_seconds: Number(fitRest) || 45,
        difficulty: fitDifficulty,
        instructions: fitInstructions.trim() || null,
        is_pro: fitIsPro,
        is_published: true,
      });

      if (error) throw error;
      setStatus({ type: 'success', msg: 'Workout clip published to Fitness Studio!' });
      setFitTitle('');
      setFitMuscle('');
      setFitMediaUrl('');
      setFitMediaFile(null);
      setFitInstructions('');
      setFitIsPro(false);
    } catch (err: any) {
      setStatus({ type: 'error', msg: err?.message || 'Failed to publish workout.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-10 text-[#1B3B2B] sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#668D2D]">
            Admin Workspace
          </p>
          <h1 className="mt-1 text-3xl font-extrabold">Content CMS</h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Publish Learn Hub guides, Healthy Recipes, and Fitness clips directly — no coding
            needed.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('learn');
              setStatus(null);
            }}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              activeTab === 'learn'
                ? 'bg-[#1B3B2B] text-[#FAF8F5]'
                : 'border border-[#1B3B2B]/15 bg-white text-[#1B3B2B] hover:border-[#1B3B2B]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Learn Hub
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('recipes');
              setStatus(null);
            }}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              activeTab === 'recipes'
                ? 'bg-[#668D2D] text-white'
                : 'border border-[#1B3B2B]/15 bg-white text-[#1B3B2B] hover:border-[#668D2D]'
            }`}
          >
            <Utensils className="h-4 w-4" />
            Healthy Recipes
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('fitness');
              setStatus(null);
            }}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              activeTab === 'fitness'
                ? 'bg-[#ED8053] text-white'
                : 'border border-[#1B3B2B]/15 bg-white text-[#1B3B2B] hover:border-[#ED8053]'
            }`}
          >
            <Dumbbell className="h-4 w-4" />
            Fitness Studio
          </button>
        </div>

        {/* Status Banner */}
        {status && (
          <div
            className={`mb-6 flex items-center gap-2 rounded-2xl border p-4 text-sm font-medium ${
              status.type === 'success'
                ? 'border-[#668D2D]/30 bg-[#668D2D]/10 text-[#1B3B2B]'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-[#668D2D]" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            {status.msg}
          </div>
        )}

        {/* ---------- LEARN FORM ---------- */}
        {activeTab === 'learn' && (
          <form
            onSubmit={handlePublishArticle}
            className="space-y-5 rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="text-lg font-bold">New Article / PDF Guide</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Title *</label>
                <input
                  required
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  placeholder="e.g., 1-2-3 Food Sequencing for Blood Sugar"
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#1B3B2B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Category</label>
                <select
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#1B3B2B]"
                >
                  <option>Diabetes</option>
                  <option>PCOD &amp; Fertility</option>
                  <option>Nutrition Basics</option>
                  <option>Weight Management</option>
                  <option>Longevity</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Short Summary</label>
              <input
                value={artSummary}
                onChange={(e) => setArtSummary(e.target.value)}
                placeholder="1–2 line preview shown on the card"
                className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#1B3B2B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Article Content *</label>
              <textarea
                required
                rows={6}
                value={artContent}
                onChange={(e) => setArtContent(e.target.value)}
                placeholder="Write your authentic blog content here..."
                className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#1B3B2B]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Cover Image (with your logo)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setArtCoverFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 p-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Optional PDF Attachment</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setArtPdfFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 p-2 text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={artIsPro}
                onChange={(e) => setArtIsPro(e.target.checked)}
                className="h-4 w-4 accent-[#1B3B2B]"
              />
              Members Only (Pro Badge)
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#1B3B2B]/90 disabled:opacity-60"
            >
              <UploadCloud className="h-4 w-4" />
              {loading ? 'Publishing...' : 'Publish Article'}
            </button>
          </form>
        )}

        {/* ---------- RECIPES FORM ---------- */}
        {activeTab === 'recipes' && (
          <form
            onSubmit={handlePublishRecipe}
            className="space-y-5 rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="text-lg font-bold">New Healthy Recipe</h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Recipe Title *</label>
                <input
                  required
                  value={recTitle}
                  onChange={(e) => setRecTitle(e.target.value)}
                  placeholder="e.g., High-Protein Ragi Vegetable Noodles"
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#668D2D]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Meal Type</label>
                <select
                  value={recCategory}
                  onChange={(e) => setRecCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none"
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snack</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
              <div>
                <label className="mb-1 block text-xs font-semibold">Prep (min)</label>
                <input
                  type="number"
                  value={recPrepTime}
                  onChange={(e) => setRecPrepTime(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">kcal</label>
                <input
                  type="number"
                  value={recCalories}
                  onChange={(e) => setRecCalories(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Protein (g)</label>
                <input
                  type="number"
                  step="0.1"
                  value={recProtein}
                  onChange={(e) => setRecProtein(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Carbs (g)</label>
                <input
                  type="number"
                  step="0.1"
                  value={recCarbs}
                  onChange={(e) => setRecCarbs(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Fat (g)</label>
                <input
                  type="number"
                  step="0.1"
                  value={recFat}
                  onChange={(e) => setRecFat(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Fiber (g)</label>
                <input
                  type="number"
                  step="0.1"
                  value={recFiber}
                  onChange={(e) => setRecFiber(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Ingredients (raw weights, one per line: <code>Item | Weight</code>)
              </label>
              <textarea
                rows={4}
                value={recIngredientsText}
                onChange={(e) => setRecIngredientsText(e.target.value)}
                placeholder={'Green gram | 40g\nCurd | 100g\nPeanuts | 15g'}
                className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#668D2D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Steps (one per line)</label>
              <textarea
                rows={4}
                value={recStepsText}
                onChange={(e) => setRecStepsText(e.target.value)}
                placeholder={'Wash and soak green gram overnight.\nSteam lightly for 8 minutes.'}
                className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#668D2D]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">1-2-3 Sequencing Tip</label>
                <input
                  value={recSequencingTip}
                  onChange={(e) => setRecSequencingTip(e.target.value)}
                  placeholder="e.g., Eat cucumber salad first, then this bowl."
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Recipe Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setRecImageFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 p-2 text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={recIsPro}
                onChange={(e) => setRecIsPro(e.target.checked)}
                className="h-4 w-4 accent-[#668D2D]"
              />
              Members Only (Pro Badge)
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-[#668D2D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#668D2D]/90 disabled:opacity-60"
            >
              <UploadCloud className="h-4 w-4" />
              {loading ? 'Publishing...' : 'Publish Recipe'}
            </button>
          </form>
        )}

        {/* ---------- FITNESS FORM ---------- */}
        {activeTab === 'fitness' && (
          <form
            onSubmit={handlePublishWorkout}
            className="space-y-5 rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="text-lg font-bold">New Fitness Clip / GIF</h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Exercise Title *</label>
                <input
                  required
                  value={fitTitle}
                  onChange={(e) => setFitTitle(e.target.value)}
                  placeholder="e.g., Bodyweight Chair Squats"
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED8053]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Category</label>
                <select
                  value={fitCategory}
                  onChange={(e) => setFitCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm outline-none"
                >
                  <option>Home Strength</option>
                  <option>Core</option>
                  <option>Mobility</option>
                  <option>Diabetes Walk</option>
                  <option>PCOD Strength</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Target Muscle</label>
                <input
                  value={fitMuscle}
                  onChange={(e) => setFitMuscle(e.target.value)}
                  placeholder="Quads / Glutes"
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Sets</label>
                <input
                  value={fitSets}
                  onChange={(e) => setFitSets(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Reps</label>
                <input
                  value={fitReps}
                  onChange={(e) => setFitReps(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Rest (sec)</label>
                <input
                  type="number"
                  value={fitRest}
                  onChange={(e) => setFitRest(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Media Type</label>
                <select
                  value={fitMediaType}
                  onChange={(e) => setFitMediaType(e.target.value as 'gif' | 'video' | 'youtube')}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm"
                >
                  <option value="gif">Looping GIF</option>
                  <option value="video">Looping MP4 Video</option>
                  <option value="youtube">YouTube Link</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Difficulty</label>
                <select
                  value={fitDifficulty}
                  onChange={(e) => setFitDifficulty(e.target.value)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Upload GIF / MP4 Clip</label>
                <input
                  type="file"
                  accept="image/gif,video/mp4,video/webm"
                  onChange={(e) => setFitMediaFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-[#1B3B2B]/20 p-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  OR Paste Pexels / YouTube URL
                </label>
                <input
                  value={fitMediaUrl}
                  onChange={(e) => setFitMediaUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Form Cues / Notes</label>
              <textarea
                rows={3}
                value={fitInstructions}
                onChange={(e) => setFitInstructions(e.target.value)}
                placeholder="Keep chest upright, exhale while standing up..."
                className="w-full rounded-xl border border-[#1B3B2B]/20 px-3.5 py-2.5 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={fitIsPro}
                onChange={(e) => setFitIsPro(e.target.checked)}
                className="h-4 w-4 accent-[#ED8053]"
              />
              Members Only (Pro Badge)
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-[#ED8053] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#ED8053]/90 disabled:opacity-60"
            >
              <UploadCloud className="h-4 w-4" />
              {loading ? 'Publishing...' : 'Publish Workout'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
