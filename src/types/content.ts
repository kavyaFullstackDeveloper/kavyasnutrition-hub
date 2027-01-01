// src/types/content.ts

export interface Article {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string | null;
  content: string;
  cover_image_url: string | null;
  pdf_url: string | null;
  is_pro: boolean;
  is_published: boolean;
  created_at: string;
}

export interface RecipeIngredient {
  item: string;
  weight: string;
}

export interface Recipe {
  id: string;
  title: string;
  slug: string;
  category: string;
  image_url: string | null;
  prep_time_mins: number | null;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  fiber_g: number | null;
  ingredients: RecipeIngredient[];
  steps: string[];
  sequencing_tip: string | null;
  is_pro: boolean;
  is_published: boolean;
  created_at: string;
}

export interface Workout {
  id: string;
  title: string;
  category: string;
  target_muscle: string | null;
  media_url: string;
  media_type: 'gif' | 'video' | 'youtube';
  sets: string | null;
  reps: string | null;
  rest_seconds: number | null;
  difficulty: string | null;
  instructions: string | null;
  is_pro: boolean;
  is_published: boolean;
  created_at: string;
}
