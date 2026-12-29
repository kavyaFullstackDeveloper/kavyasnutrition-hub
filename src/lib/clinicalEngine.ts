// src/lib/clinicalEngine.ts
// Kavyasnutrition Hub — Clinical Nutrition, Meal Plate & Fitness Engine

export type Gender = 'female' | 'male' | 'other';

export type ClinicalGoal =
  | 'fat_loss'
  | 'diabetes_remission'
  | 'pcod_fertility'
  | 'lactating_mother'
  | 'postpartum_recovery'
  | 'healthy_weight_gain'
  | 'super_gut'
  | 'general_wellness';

export type ActivityLevel = {
  label: string;
  factor: number;
  description: string;
};

export const PAL_ACTIVITY_LEVELS: ActivityLevel[] = [
  { label: 'Sedentary', factor: 1.2, description: 'Desk job, minimal exercise' },
  { label: 'Lightly Active', factor: 1.375, description: 'Light exercise 1–3 days/week' },
  { label: 'Moderately Active', factor: 1.55, description: 'Moderate exercise 3–5 days/week' },
  { label: 'Very Active', factor: 1.725, description: 'Hard exercise 6–7 days/week' },
];

export interface ClinicalInput {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityFactor: number;
  goal: ClinicalGoal;
  medicalConditions?: string[];
  diastasisRectiFingers?: number;
}

export interface ClinicalTargets {
  bmi: number;
  bmiCategory: 'Underweight' | 'Normal' | 'Overweight' | 'Obese Class I' | 'Obese Class II';
  bmr: number;
  tdee: number;
  dailyCalories: number;
  carbsGrams: number;
  proteinGrams: number;
  fatGrams: number;
  fiberGrams: number;
  adjustmentNote: string;
  protocolTags: string[];
}

export interface RawFoodItem {
  id: string;
  name: string;
  category: 'South Indian Staples' | 'Proteins' | 'Vegetables & Greens' | 'Healthy Fats & Seeds' | 'Fruits' | 'Global Staples';
  isSouthIndian: boolean;
  per100g: {
    calories: number;
    carbs: number;
    protein: number;
    fat: number;
    fiber: number;
  };
  defaultRawGrams: number;
  clinicalTag?: string;
}

export interface LoggedMealEntry {
  foodId: string;
  name: string;
  rawGrams: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
}

export interface WorkoutPlan {
  title: string;
  location: 'Home' | 'Gym' | 'Home / Gym';
  intensity: 'Gentle' | 'Low-Impact' | 'Moderate' | 'Strength-Focused';
  durationMinutes: number;
  frequencyPerWeek: string;
  focusAreas: string[];
  exercises: {
    name: string;
    setsReps: string;
    safetyNote: string;
  }[];
  clinicalWarning?: string;
}

/**
 * 1. Mifflin-St Jeor BMR + PAL TDEE + Strict 40:30:30 Macro Split + 30g/day Fiber
 */
export function calculateClinicalTargets(input: ClinicalInput): ClinicalTargets {
  const heightM = input.heightCm / 100;
  const bmi = Number((input.weightKg / (heightM * heightM)).toFixed(1));

  let bmiCategory: ClinicalTargets['bmiCategory'] = 'Normal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi < 25) bmiCategory = 'Normal';
  else if (bmi < 30) bmiCategory = 'Overweight';
  else if (bmi < 35) bmiCategory = 'Obese Class I';
  else bmiCategory = 'Obese Class II';

  // Mifflin-St Jeor Equation
  const genderOffset = input.gender === 'male' ? 5 : -161;
  const bmr = Math.round(10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + genderOffset);
  const tdee = Math.round(bmr * input.activityFactor);

  // Goal-specific calorie formula
  let dailyCalories = tdee;
  let adjustmentNote = 'Maintenance TDEE';

  switch (input.goal) {
    case 'fat_loss':
    case 'diabetes_remission':
    case 'pcod_fertility':
      dailyCalories = Math.max(1200, tdee - 350);
      adjustmentNote = 'TDEE - 350 kcal (Clinical Deficit)';
      break;
    case 'lactating_mother':
    case 'postpartum_recovery':
      dailyCalories = Math.max(1500, tdee + 300 - 350);
      adjustmentNote = '(TDEE + 300 lactation) - 350 kcal';
      break;
    case 'healthy_weight_gain':
      dailyCalories = tdee + 400;
      adjustmentNote = 'TDEE + 400 kcal (Lean Surplus)';
      break;
    default:
      dailyCalories = tdee;
      adjustmentNote = 'TDEE Maintenance';
  }

  // Strict 40% Carbs : 30% Protein : 30% Fat + 30g/day Fiber
  const carbsGrams = Math.round((dailyCalories * 0.4) / 4);
  const proteinGrams = Math.round((dailyCalories * 0.3) / 4);
  const fatGrams = Math.round((dailyCalories * 0.3) / 9);
  const fiberGrams = 30;

  // Clinical Protocol Tags
  const protocolTags: string[] = ['40:30:30 Macro Rule', '30g Daily Fiber'];
  const conditionsLower = (input.medicalConditions || []).map((c) => c.toLowerCase());

  if (input.goal === 'diabetes_remission' || conditionsLower.some((c) => c.includes('diabet') || c.includes('hba1c'))) {
    protocolTags.push('Food Sequencing (Fiber → Protein/Fat → Carbs)');
    protocolTags.push('10-min Post-Meal Walk');
  }

  if (input.goal === 'pcod_fertility' || conditionsLower.some((c) => c.includes('pcod') || c.includes('pcos') || c.includes('fertility'))) {
    protocolTags.push('Seed Cycling (Flax/Pumpkin → Sesame/Sunflower)');
  }

  if (
    input.goal === 'postpartum_recovery' ||
    input.goal === 'lactating_mother' ||
    (input.diastasisRectiFingers !== undefined && input.diastasisRectiFingers >= 2)
  ) {
    protocolTags.push('2-Finger Diastasis Recti Check');
    protocolTags.push('Pelvic Floor Safe Core Rehab');
  }

  if (input.goal === 'super_gut' || conditionsLower.some((c) => c.includes('gut') || c.includes('bloat') || c.includes('ibs'))) {
    protocolTags.push('Prebiotic Fiber Diversity + Fermented Foods');
  }

  return {
    bmi,
    bmiCategory,
    bmr,
    tdee,
    dailyCalories,
    carbsGrams,
    proteinGrams,
    fatGrams,
    fiberGrams,
    adjustmentNote,
    protocolTags,
  };
}

/**
 * 2. South Indian & Global Raw Uncooked Food Nutrient Bank (per 100g raw weight)
 */
export const RAW_FOOD_NUTRIENT_BANK: RawFoodItem[] = [
  // South Indian Staples
  { id: 'ragi-flour', name: 'Ragi (Finger Millet) Flour (Raw)', category: 'South Indian Staples', isSouthIndian: true, per100g: { calories: 328, carbs: 72, protein: 7.3, fat: 1.3, fiber: 11.5 }, defaultRawGrams: 50, clinicalTag: 'Low GI / Calcium-Rich' },
  { id: 'foxtail-millet', name: 'Foxtail Millet / Korralu (Raw)', category: 'South Indian Staples', isSouthIndian: true, per100g: { calories: 351, carbs: 63, protein: 11.2, fat: 4.0, fiber: 8.0 }, defaultRawGrams: 50, clinicalTag: 'Diabetes Friendly' },
  { id: 'sona-masoori-brown', name: 'Hand-Pounded Brown Rice (Raw)', category: 'South Indian Staples', isSouthIndian: true, per100g: { calories: 362, carbs: 76, protein: 7.5, fat: 2.7, fiber: 3.5 }, defaultRawGrams: 50 },
  { id: 'toor-dal', name: 'Toor Dal / Kandhi Pappu (Raw)', category: 'South Indian Staples', isSouthIndian: true, per100g: { calories: 343, carbs: 62.8, protein: 22.3, fat: 1.7, fiber: 15.0 }, defaultRawGrams: 30, clinicalTag: 'High Fiber' },
  { id: 'moong-dal', name: 'Whole Green Moong / Pesalu (Raw)', category: 'South Indian Staples', isSouthIndian: true, per100g: { calories: 347, carbs: 62.6, protein: 23.9, fat: 1.2, fiber: 16.3 }, defaultRawGrams: 40, clinicalTag: 'Pesarattu Base' },
  { id: 'urad-dal', name: 'Black Urad Dal / Minumulu (Raw)', category: 'South Indian Staples', isSouthIndian: true, per100g: { calories: 341, carbs: 58.9, protein: 25.2, fat: 1.6, fiber: 18.3 }, defaultRawGrams: 30 },
  { id: 'idli-rava', name: 'Idli Rava (Parboiled Rice Raw)', category: 'South Indian Staples', isSouthIndian: true, per100g: { calories: 356, carbs: 79, protein: 7.1, fat: 0.6, fiber: 1.8 }, defaultRawGrams: 45 },

  // Proteins
  { id: 'paneer-lowfat', name: 'Paneer (Low-Fat Fresh)', category: 'Proteins', isSouthIndian: true, per100g: { calories: 208, carbs: 3.5, protein: 20.0, fat: 12.5, fiber: 0 }, defaultRawGrams: 80, clinicalTag: 'High Protein' },
  { id: 'egg-whole', name: 'Whole Egg (Raw Edible)', category: 'Proteins', isSouthIndian: false, per100g: { calories: 143, carbs: 0.7, protein: 12.6, fat: 9.5, fiber: 0 }, defaultRawGrams: 100 },
  { id: 'chicken-breast', name: 'Chicken Breast (Raw Skinless)', category: 'Proteins', isSouthIndian: false, per100g: { calories: 120, carbs: 0, protein: 22.5, fat: 2.6, fiber: 0 }, defaultRawGrams: 120, clinicalTag: 'Lean Protein' },
  { id: 'greek-yogurt', name: 'Hung Curd / Greek Yogurt (Unsweetened)', category: 'Proteins', isSouthIndian: true, per100g: { calories: 97, carbs: 4.0, protein: 10.0, fat: 4.5, fiber: 0 }, defaultRawGrams: 100, clinicalTag: 'Probiotic / Gut' },
  { id: 'tofu-firm', name: 'Firm Tofu (Raw)', category: 'Proteins', isSouthIndian: false, per100g: { calories: 144, carbs: 2.8, protein: 15.8, fat: 8.7, fiber: 2.3 }, defaultRawGrams: 100 },
  { id: 'soya-chunks', name: 'Soya Chunks (Dry Raw)', category: 'Proteins', isSouthIndian: true, per100g: { calories: 345, carbs: 33.0, protein: 52.0, fat: 0.5, fiber: 13.0 }, defaultRawGrams: 30, clinicalTag: 'Complete Veg Protein' },

  // Vegetables & Greens
  { id: 'moringa-leaves', name: 'Drumstick Leaves / Munagaku (Raw)', category: 'Vegetables & Greens', isSouthIndian: true, per100g: { calories: 64, carbs: 8.3, protein: 9.4, fat: 1.4, fiber: 2.0 }, defaultRawGrams: 50, clinicalTag: 'Iron & Lactation' },
  { id: 'okra-bhindi', name: 'Okra / Bendakaya (Raw)', category: 'Vegetables & Greens', isSouthIndian: true, per100g: { calories: 33, carbs: 7.5, protein: 1.9, fat: 0.2, fiber: 3.2 }, defaultRawGrams: 150, clinicalTag: 'Blood Sugar Control' },
  { id: 'bottle-gourd', name: 'Bottle Gourd / Sorakaya (Raw)', category: 'Vegetables & Greens', isSouthIndian: true, per100g: { calories: 14, carbs: 3.4, protein: 0.6, fat: 0.0, fiber: 0.5 }, defaultRawGrams: 200 },
  { id: 'broccoli', name: 'Broccoli Florets (Raw)', category: 'Vegetables & Greens', isSouthIndian: false, per100g: { calories: 34, carbs: 6.6, protein: 2.8, fat: 0.4, fiber: 2.6 }, defaultRawGrams: 100, clinicalTag: 'Estrogen Detox' },
  { id: 'spinach', name: 'Palak / Spinach (Raw)', category: 'Vegetables & Greens', isSouthIndian: true, per100g: { calories: 23, carbs: 3.6, protein: 2.9, fat: 0.4, fiber: 2.2 }, defaultRawGrams: 100 },

  // Healthy Fats & Seeds (Seed Cycling)
  { id: 'flax-seeds', name: 'Flax Seeds (Raw Ground)', category: 'Healthy Fats & Seeds', isSouthIndian: false, per100g: { calories: 534, carbs: 28.9, protein: 18.3, fat: 42.2, fiber: 27.3 }, defaultRawGrams: 15, clinicalTag: 'Seed Cycling Phase 1' },
  { id: 'pumpkin-seeds', name: 'Pumpkin Seeds (Raw)', category: 'Healthy Fats & Seeds', isSouthIndian: false, per100g: { calories: 559, carbs: 10.7, protein: 30.2, fat: 49.0, fiber: 6.0 }, defaultRawGrams: 15, clinicalTag: 'Seed Cycling Phase 1' },
  { id: 'sesame-seeds', name: 'Sesame Seeds / Nuvvulu (Raw)', category: 'Healthy Fats & Seeds', isSouthIndian: true, per100g: { calories: 573, carbs: 23.4, protein: 17.7, fat: 49.7, fiber: 11.8 }, defaultRawGrams: 15, clinicalTag: 'Seed Cycling Phase 2' },
  { id: 'sunflower-seeds', name: 'Sunflower Seeds (Raw)', category: 'Healthy Fats & Seeds', isSouthIndian: false, per100g: { calories: 584, carbs: 20.0, protein: 20.8, fat: 51.5, fiber: 8.6 }, defaultRawGrams: 15, clinicalTag: 'Seed Cycling Phase 2' },
  { id: 'cow-ghee', name: 'A2 Cow Ghee', category: 'Healthy Fats & Seeds', isSouthIndian: true, per100g: { calories: 900, carbs: 0, protein: 0, fat: 99.8, fiber: 0 }, defaultRawGrams: 5 },
  { id: 'almonds', name: 'Soaked Almonds (Raw)', category: 'Healthy Fats & Seeds', isSouthIndian: false, per100g: { calories: 579, carbs: 21.6, protein: 21.2, fat: 49.9, fiber: 12.5 }, defaultRawGrams: 15 },

  // Fruits & Global Staples
  { id: 'guava', name: 'Guava / Jama (Raw)', category: 'Fruits', isSouthIndian: true, per100g: { calories: 68, carbs: 14.3, protein: 2.6, fat: 1.0, fiber: 5.4 }, defaultRawGrams: 100, clinicalTag: 'Low GI Fruit' },
  { id: 'rolled-oats', name: 'Rolled Oats (Raw)', category: 'Global Staples', isSouthIndian: false, per100g: { calories: 389, carbs: 66.3, protein: 16.9, fat: 6.9, fiber: 10.6 }, defaultRawGrams: 40, clinicalTag: 'Beta-Glucan Fiber' },
  { id: 'quinoa', name: 'Quinoa (Raw)', category: 'Global Staples', isSouthIndian: false, per100g: { calories: 368, carbs: 64.2, protein: 14.1, fat: 6.1, fiber: 7.0 }, defaultRawGrams: 45 },
];

export function calculateMealEntry(food: RawFoodItem, rawGrams: number): LoggedMealEntry {
  const factor = rawGrams / 100;
  return {
    foodId: food.id,
    name: food.name,
    rawGrams,
    calories: Number((food.per100g.calories * factor).toFixed(1)),
    carbs: Number((food.per100g.carbs * factor).toFixed(1)),
    protein: Number((food.per100g.protein * factor).toFixed(1)),
    fat: Number((food.per100g.fat * factor).toFixed(1)),
    fiber: Number((food.per100g.fiber * factor).toFixed(1)),
  };
}

export function evaluateDailyAlerts(
  totals: { calories: number; carbs: number; protein: number; fat: number; fiber: number },
  targets: ClinicalTargets
): { type: 'low_fiber' | 'macro_imbalance' | 'high_calorie'; severity: 'warning' | 'critical'; message: string }[] {
  const alerts: { type: 'low_fiber' | 'macro_imbalance' | 'high_calorie'; severity: 'warning' | 'critical'; message: string }[] = [];

  if (totals.calories > targets.dailyCalories + 150) {
    alerts.push({
      type: 'high_calorie',
      severity: 'critical',
      message: `Daily intake (${Math.round(totals.calories)} kcal) exceeded clinical target (${targets.dailyCalories} kcal).`,
    });
  }

  if (totals.fiber < 18 && totals.calories >= targets.dailyCalories * 0.7) {
    alerts.push({
      type: 'low_fiber',
      severity: 'warning',
      message: `Fiber is at ${totals.fiber.toFixed(1)}g vs 30g/day goal. Add raw salads, greens, or soaked seeds.`,
    });
  }

  if (totals.protein < targets.proteinGrams * 0.6 && totals.calories >= targets.dailyCalories * 0.7) {
    alerts.push({
      type: 'macro_imbalance',
      severity: 'warning',
      message: `Protein is lagging (${totals.protein.toFixed(1)}g vs ${targets.proteinGrams}g target).`,
    });
  }

  return alerts;
}

/**
 * 3. BMI & Goal-Matched Home / Gym Fitness Engine
 */
export function getBmiMatchedWorkoutPlan(
  bmi: number,
  goal: ClinicalGoal,
  diastasisRectiFingers?: number
): WorkoutPlan {
  if (goal === 'postpartum_recovery' || goal === 'lactating_mother' || (diastasisRectiFingers && diastasisRectiFingers >= 2)) {
    return {
      title: 'Postpartum Core & Pelvic Floor Rebuild',
      location: 'Home',
      intensity: 'Gentle',
      durationMinutes: 25,
      frequencyPerWeek: '4–5 days/week',
      focusAreas: ['Diaphragmatic Breathing', 'Deep Core (TVA)', 'Posture & Back Relief'],
      exercises: [
        { name: '360° Ribcage Breathing', setsReps: '3 sets × 8 slow breaths', safetyNote: 'Avoid doming or coning along midline.' },
        { name: 'Heel Slides (Supine)', setsReps: '2 sets × 10/side', safetyNote: 'Keep lower back gently neutral.' },
        { name: 'Glute Bridges', setsReps: '3 sets × 12 reps', safetyNote: 'Exhale on lift, engage pelvic floor.' },
        { name: 'Seated Cat-Cow & Shoulder Rolls', setsReps: '2 sets × 10 reps', safetyNote: 'Relieves nursing posture tension.' },
      ],
      clinicalWarning: 'Perform the 2-finger Diastasis Recti check before progressing to planks or crunches.',
    };
  }

  if (bmi >= 30) {
    return {
      title: 'Joint-Safe Metabolic Fat Burn',
      location: 'Home',
      intensity: 'Low-Impact',
      durationMinutes: 30,
      frequencyPerWeek: '5 days/week',
      focusAreas: ['Zero-Impact Cardio', 'Insulin Sensitivity', 'Joint Mobility'],
      exercises: [
        { name: 'Brisk Post-Meal Walking', setsReps: '3 × 10 mins (after meals)', safetyNote: 'Blunts glucose spikes gently.' },
        { name: 'Box / Chair Squats', setsReps: '3 sets × 10 reps', safetyNote: 'Control descent to protect knees.' },
        { name: 'Wall Push-Ups', setsReps: '3 sets × 12 reps', safetyNote: 'Keep core braced and elbows tucked.' },
        { name: 'Resistance Band Rows', setsReps: '3 sets × 12 reps', safetyNote: 'Squeeze shoulder blades smoothly.' },
      ],
      clinicalWarning: 'Avoid high-impact jumping until BMI and knee strength improve.',
    };
  }

  if (goal === 'healthy_weight_gain' || bmi < 18.5) {
    return {
      title: 'Lean Hypertrophy & Strength Foundation',
      location: 'Gym',
      intensity: 'Strength-Focused',
      durationMinutes: 45,
      frequencyPerWeek: '4 days/week',
      focusAreas: ['Progressive Overload', 'Compound Lifts', 'Muscle Building'],
      exercises: [
        { name: 'Goblet Squats', setsReps: '3 sets × 10–12 reps', safetyNote: 'Rest 90s between sets.' },
        { name: 'Dumbbell Romanian Deadlift', setsReps: '3 sets × 10 reps', safetyNote: 'Hinge at hips with flat spine.' },
        { name: 'Dumbbell Chest Press', setsReps: '3 sets × 10 reps', safetyNote: 'Full controlled range of motion.' },
        { name: 'Lat Pulldown', setsReps: '3 sets × 12 reps', safetyNote: 'Pull to upper chest, no swinging.' },
      ],
    };
  }

  return {
    title: 'Metabolic Tone & Strength Circuit',
    location: 'Home / Gym',
    intensity: 'Moderate',
    durationMinutes: 40,
    frequencyPerWeek: '5 days/week',
    focusAreas: ['Body Recomposition', 'Hormonal Balance', 'Core Stability'],
    exercises: [
      { name: 'Reverse Lunges', setsReps: '3 sets × 10/leg', safetyNote: 'Keep front knee stacked over ankle.' },
      { name: 'Push-Ups (Knee or Full)', setsReps: '3 sets × 10–12 reps', safetyNote: 'Maintain straight plank line.' },
      { name: 'Single-Arm Dumbbell Row', setsReps: '3 sets × 12/side', safetyNote: 'Control the lowering phase.' },
      { name: 'Forearm Plank + Post-Meal Walk', setsReps: '3 × 30s + 10 min walk', safetyNote: 'Breathe steadily throughout hold.' },
    ],
  };
}

