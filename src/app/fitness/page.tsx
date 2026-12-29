'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Dumbbell,
  Clock,
  Flame,
  HeartPulse,
  ShieldCheck,
  CheckCircle2,
  Circle,
  Sparkles,
  Footprints,
  BedDouble,
  Play,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import SubscriptionGate from '@/components/auth/SubscriptionGate';

type Sex = 'female' | 'male';
type FitnessGoal = 'fat_loss' | 'muscle_gain' | 'metabolic_maintenance';
type HealthCondition =
  | 'none'
  | 'diabetes'
  | 'pcod_thyroid'
  | 'postpartum'
  | 'knee_back_pain';

interface DayWorkout {
  day: string;
  type: 'strength' | 'walk' | 'rest';
  focus: string;
  duration: string;
  exercises: string;
  howToGuide: string[];
  intensity: 'Low' | 'Moderate' | 'Moderate-High';
}

function getBmiCategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-300' };
  if (bmi < 23) return { label: 'Healthy (Asian Indian)', color: 'text-[#A7D36B]' };
  if (bmi < 25) return { label: 'Overweight', color: 'text-[#ED8053]' };
  return { label: 'Obese / Metabolic Risk', color: 'text-red-300' };
}

function generateWeeklyPlan(
  sex: Sex,
  bmi: number,
  goal: FitnessGoal,
  condition: HealthCondition
): {
  summary: string;
  safetyNote: string;
  dailyMinutes: string;
  days: DayWorkout[];
} {
  if (condition === 'postpartum') {
    return {
      summary: 'Gentle Postpartum Core Healing & Pelvic Floor Recovery',
      safetyNote:
        'Avoid crunches, planks, and high-impact jumping until cleared for diastasis recti (<2-finger gap).',
      dailyMinutes: '20–30 mins/day',
      days: [
        {
          day: 'Monday',
          type: 'strength',
          focus: 'Pelvic Floor + Core',
          duration: '20 min',
          exercises: 'Diaphragmatic breathing, Kegels, heel slides, pelvic tilts',
          howToGuide: [
            'Warm up 3 min with slow belly breathing (inhale expand ribs, exhale draw navel in).',
            'Do 2 sets × 10 reps of gentle heel slides and pelvic tilts. Rest 45 sec between sets.',
            'Finish with 2 min quiet lying rest focusing on relaxing the pelvic floor.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Tuesday',
          type: 'walk',
          focus: 'Gentle Recovery Walk',
          duration: '25 min',
          exercises: 'Easy pace flat walk + shoulder/neck rolls',
          howToGuide: [
            'Walk at a comfortable pace where you can easily talk in full sentences.',
            'Keep posture tall, shoulders relaxed, and wear supportive shoes.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Wednesday',
          type: 'strength',
          focus: 'Lower Body Mobility',
          duration: '20 min',
          exercises: 'Glute bridges, light wall sits, seated band rows',
          howToGuide: [
            '2 sets × 10–12 slow reps with 60 sec rest.',
            'Stop immediately if you feel pelvic heaviness or lower back pulling.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Thursday',
          type: 'rest',
          focus: 'Active Mobility & Rest',
          duration: '15 min',
          exercises: 'Cat-cow, child’s pose, deep breathing',
          howToGuide: [
            'Spend 10–15 min stretching hips, neck, and upper back.',
            'Focus on hydration and 7+ hrs of broken/restorative sleep support.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Friday',
          type: 'strength',
          focus: 'Full Body Light Strength',
          duration: '25 min',
          exercises: 'Wall push-ups, chair squats, light bicep curls',
          howToGuide: [
            '2 sets × 10 reps each move. Exhale on effort (pushing/standing up).',
            'Use a light band or 1–2 kg water bottles if dumbbells aren’t available.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Saturday',
          type: 'walk',
          focus: 'Post-Meal Walk Protocol',
          duration: '30 min',
          exercises: '3 × 10-min slow walks after main meals',
          howToGuide: [
            'Start walking 10–15 minutes after breakfast, lunch, and dinner.',
            'Helps stabilize post-meal blood sugar and supports digestion.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Sunday',
          type: 'rest',
          focus: 'Full Rest & Recovery',
          duration: 'Rest',
          exercises: 'Light stretching & hydration focus',
          howToGuide: [
            'No structured workout today. Focus on nourishing warm meals and rest.',
          ],
          intensity: 'Low',
        },
      ],
    };
  }

  if (condition === 'knee_back_pain' || bmi >= 30) {
    return {
      summary: 'Joint-Safe Low-Impact Fat Loss & Insulin Sensitivity Plan',
      safetyNote:
        'Zero jumping or deep squats. Prioritize chair-assisted moves, flat walking, and core bracing.',
      dailyMinutes: '30–40 mins/day',
      days: [
        {
          day: 'Monday',
          type: 'strength',
          focus: 'Upper Body Strength',
          duration: '30 min',
          exercises: 'Seated dumbbell press, band rows, wall push-ups',
          howToGuide: [
            'Warm up shoulders and wrists for 5 min.',
            'Complete 3 sets × 10–12 reps per exercise, resting 60 sec between sets.',
            'Keep feet planted firmly on the floor and back straight against the chair.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Tuesday',
          type: 'walk',
          focus: 'Brisk Flat Walk',
          duration: '35 min',
          exercises: 'Steady-pace walk (3,500–4,000 steps) + calf stretch',
          howToGuide: [
            'First 5 min easy warm-up walk, next 25 min brisk pace, last 5 min cool-down.',
            'Stretch calves and hamstrings gently after finishing.',
          ],
          intensity: 'Moderate',
        },
        {
          day: 'Wednesday',
          type: 'strength',
          focus: 'Chair & Core Stability',
          duration: '25 min',
          exercises: 'Sit-to-stand chair squats, bird-dog, standing marches',
          howToGuide: [
            'Use a sturdy chair with no wheels for sit-to-stands.',
            '2–3 sets × 10 reps, controlling the movement slowly on the way down.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Thursday',
          type: 'rest',
          focus: 'Active Mobility & Stretch',
          duration: '20 min',
          exercises: 'Hip openers, thoracic twists, light walking',
          howToGuide: [
            'Gentle stretching reduces joint stiffness and keeps cortisol low.',
            'Drink 2 glasses of water before and after mobility work.',
          ],
          intensity: 'Low',
        },
        {
          day: 'Friday',
          type: 'strength',
          focus: 'Full Body Resistance',
          duration: '30 min',
          exercises: 'Glute bridges, band pull-aparts, incline push-ups',
          howToGuide: [
            '3 sets × 10 reps. Rest 60 sec between sets.',
            'Keep knees aligned with toes; stop if any sharp joint pain occurs.',
          ],
          intensity: 'Moderate',
        },
        {
          day: 'Saturday',
          type: 'walk',
          focus: 'Post-Meal Walks',
          duration: '30 min',
          exercises: '3 × 10-min walk after breakfast, lunch & dinner',
          howToGuide: [
            'Walking 10 min after meals acts like a natural glucose sponge.',
            'Even slow indoor walking counts!',
          ],
          intensity: 'Moderate',
        },
        {
          day: 'Sunday',
          type: 'rest',
          focus: 'Complete Rest & Recovery',
          duration: 'Rest',
          exercises: 'Gentle hamstring & lower-back stretch',
          howToGuide: [
            'Allow muscles and joints 24 hrs of full recovery before Monday’s session.',
          ],
          intensity: 'Low',
        },
      ],
    };
  }

  return {
    summary:
      goal === 'muscle_gain'
        ? `${sex === 'female' ? 'Women’s' : 'Men’s'} Lean Muscle & Body Recomposition`
        : condition === 'diabetes'
        ? 'Blood Sugar Control & Visceral Fat Loss Protocol'
        : condition === 'pcod_thyroid'
        ? 'Hormone-Friendly Strength & Cortisol-Balanced Plan'
        : 'Sustainable Fat Loss & Metabolic Fitness Plan',
    safetyNote:
      condition === 'diabetes'
        ? 'Check blood glucose before intense workouts; always carry a quick carb source if on medication.'
        : 'Pair workouts with your 40:30:30 macro split and 10-min post-meal walks daily.',
    dailyMinutes: goal === 'muscle_gain' ? '45–50 mins/day' : '35–40 mins/day',
    days: [
      {
        day: 'Monday',
        type: 'strength',
        focus: 'Full Body Strength A',
        duration: '40 min',
        exercises: 'Squats, push-ups, dumbbell rows, glute bridges, plank',
        howToGuide: [
          'Warm up 5 min with arm circles, hip swings, and marching in place.',
          'Do 3 sets × 10–12 reps per exercise (plank: 3 × 30 sec). Rest 60 sec between sets.',
          'Cool down 5 min with quad, chest, and back stretches.',
        ],
        intensity: 'Moderate',
      },
      {
        day: 'Tuesday',
        type: 'walk',
        focus: 'Zone 2 Brisk Walk / Cardio',
        duration: '35 min',
        exercises: 'Incline walk or fast flat walk',
        howToGuide: [
          'Maintain a brisk pace where talking is slightly challenging but still possible.',
          'Ideal for burning fat without spiking hunger or cortisol.',
        ],
        intensity: 'Moderate',
      },
      {
        day: 'Wednesday',
        type: 'strength',
        focus: 'Upper Body + Core',
        duration: '35 min',
        exercises: 'Shoulder press, bent-over rows, bicep curls, dead bugs, side plank',
        howToGuide: [
          '3 sets × 12 reps with controlled tempo (2 sec down, 1 sec up).',
          'Engage core throughout standing presses to protect your lower back.',
        ],
        intensity: 'Moderate',
      },
      {
        day: 'Thursday',
        type: 'walk',
        focus: 'Active Recovery + Post-Meal Walks',
        duration: '30 min',
        exercises: 'Mobility flow + 3 × 10-min post-meal walks',
        howToGuide: [
          'Keep today light to support muscle repair.',
          'Walk gently for 10 min after each main meal.',
        ],
        intensity: 'Low',
      },
      {
        day: 'Friday',
        type: 'strength',
        focus: 'Full Body Strength B',
        duration: '40 min',
        exercises: 'Reverse lunges, Romanian deadlifts, chest press, bird-dog',
        howToGuide: [
          '3 sets × 10–12 reps. Keep your spine neutral during deadlifts.',
          'Rest 60–75 sec between sets to maintain good form.',
        ],
        intensity: 'Moderate-High',
      },
      {
        day: 'Saturday',
        type: 'walk',
        focus: 'Conditioning / Stairs / Dance',
        duration: '30 min',
        exercises: '20 min brisk intervals + 10 min cool-down stretch',
        howToGuide: [
          'Alternate 2 min fast walking/stairs with 1 min easy recovery walk.',
          'Finish with full-body stretching.',
        ],
        intensity: 'Moderate-High',
      },
      {
        day: 'Sunday',
        type: 'rest',
        focus: 'Rest & Recharge',
        duration: 'Rest',
        exercises: 'Gentle stretching & weekly step review',
        howToGuide: [
          'Muscles grow during rest! Focus on protein intake, hydration & sleep.',
        ],
        intensity: 'Low',
      },
    ],
  };
}

export default function FitnessAddaPage() {
  const [sex, setSex] = useState<Sex>('female');
  const [heightCm, setHeightCm] = useState<number>(160);
  const [weightKg, setWeightKg] = useState<number>(68);
  const [goal, setGoal] = useState<FitnessGoal>('fat_loss');
  const [condition, setCondition] = useState<HealthCondition>('diabetes');
  const [completedDays, setCompletedDays] = useState<Record<string, boolean>>({});
  const [expandedDay, setExpandedDay] = useState<string>('Monday');

  useEffect(() => {
    const saved = localStorage.getItem('kh_fitness_completed_days');
    if (saved) setCompletedDays(JSON.parse(saved));
  }, []);

  const toggleComplete = (day: string) => {
    setCompletedDays((prev) => {
      const next = { ...prev, [day]: !prev[day] };
      localStorage.setItem('kh_fitness_completed_days', JSON.stringify(next));
      return next;
    });
  };

  const bmi = useMemo(() => {
    const hM = Math.max(1.2, heightCm / 100);
    return Number((weightKg / (hM * hM)).toFixed(1));
  }, [heightCm, weightKg]);

  const bmiInfo = useMemo(() => getBmiCategory(bmi), [bmi]);
  const plan = useMemo(
    () => generateWeeklyPlan(sex, bmi, goal, condition),
    [sex, bmi, goal, condition]
  );

  const completedCount = plan.days.filter((d) => completedDays[d.day]).length;
  const progressPct = Math.round((completedCount / plan.days.length) * 100);

  return (
    <SubscriptionGate featureName="Fitness Adda — Personalized Weekly Workouts">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Enrolled + Progress Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#668D2D]/30 bg-[#668D2D]/10 px-5 py-3 text-xs font-semibold text-[#1B3B2B]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#668D2D]" />
            <span>Fitness Adda Active — Tap any day to check off &amp; expand form guidance!</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[#668D2D] shadow-sm">
            <Sparkles className="h-3.5 w-3.5" /> {completedCount}/7 Completed ({progressPct}%)
          </span>
        </div>

        {/* Inputs Panel */}
        <div className="wellness-card grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/65">Sex</label>
            <select value={sex} onChange={(e) => setSex(e.target.value as Sex)} className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs font-semibold outline-none focus:border-[#ED8053]">
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/65">Height (cm)</label>
            <input type="number" min={120} max={220} value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs font-semibold outline-none focus:border-[#ED8053]" />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/65">Weight (kg)</label>
            <input type="number" min={30} max={200} value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs font-semibold outline-none focus:border-[#ED8053]" />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/65">Goal</label>
            <select value={goal} onChange={(e) => setGoal(e.target.value as FitnessGoal)} className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs font-semibold outline-none focus:border-[#ED8053]">
              <option value="fat_loss">Fat Loss &amp; Toning</option>
              <option value="muscle_gain">Lean Muscle Gain</option>
              <option value="metabolic_maintenance">Metabolic Maintenance</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#1B3B2B]/65">Health Condition</label>
            <select value={condition} onChange={(e) => setCondition(e.target.value as HealthCondition)} className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs font-semibold outline-none focus:border-[#ED8053]">
              <option value="none">None / General</option>
              <option value="diabetes">Diabetes / Insulin Resistance</option>
              <option value="pcod_thyroid">PCOD / Thyroid</option>
              <option value="postpartum">Postpartum Recovery</option>
              <option value="knee_back_pain">Knee / Back Pain</option>
            </select>
          </div>
        </div>

        {/* Summary & Weekly Progress Bar */}
        <div className="rounded-[1.75rem] bg-[#1B3B2B] p-6 text-white shadow-lg space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ED8053]">Prescribed Protocol</p>
              <h1 className="font-editorial text-2xl font-bold">{plan.summary}</h1>
              <p className="text-xs text-white/80 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#A7D36B]" /> {plan.safetyNote}
              </p>
            </div>
            <div className="flex shrink-0 gap-3">
              <div className="rounded-2xl bg-white/10 px-4 py-2.5 text-center">
                <p className="text-[10px] uppercase text-white/70">BMI</p>
                <p className="font-editorial text-xl font-bold">{bmi}</p>
                <p className={`text-[10px] font-semibold ${bmiInfo.color}`}>{bmiInfo.label}</p>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-2.5 text-center">
                <p className="text-[10px] uppercase text-white/70">Daily Time</p>
                <p className="font-editorial text-lg font-bold flex items-center gap-1 justify-center">
                  <Clock className="h-4 w-4 text-[#A7D36B]" /> {plan.dailyMinutes}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-white/75">
              <span>Weekly Workout Consistency</span>
              <span className="font-bold text-[#A7D36B]">{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ED8053] to-[#A7D36B] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Interactive 7-Day Workout Cards with Tick Marks & Step-by-Step Guidance */}
        <div className="space-y-3">
          {plan.days.map((d) => {
            const done = !!completedDays[d.day];
            const isOpen = expandedDay === d.day;
            const TypeIcon =
              d.type === 'strength' ? Dumbbell : d.type === 'walk' ? Footprints : BedDouble;

            return (
              <div
                key={d.day}
                className={`wellness-card overflow-hidden transition-all duration-300 ${
                  done ? 'border-[#668D2D]/50 bg-[#668D2D]/5' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => toggleComplete(d.day)}
                      aria-label={`Mark ${d.day} workout complete`}
                      className="transition-transform active:scale-90"
                    >
                      {done ? (
                        <CheckCircle2 className="h-7 w-7 text-[#668D2D] animate-bounce [animation-iteration-count:1]" />
                      ) : (
                        <Circle className="h-7 w-7 text-[#1B3B2B]/25 hover:text-[#ED8053]" />
                      )}
                    </button>

                    <div
                      onClick={() => setExpandedDay(isOpen ? '' : d.day)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#668D2D]">
                          {d.day}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#1B3B2B]/5 px-2 py-0.5 text-[10px] font-semibold text-[#1B3B2B]">
                          <TypeIcon className={`h-3 w-3 ${d.type === 'strength' ? 'text-[#ED8053] animate-pulse' : 'text-[#668D2D]'}`} />
                          {d.duration}
                        </span>
                      </div>
                      <h3 className={`font-editorial text-lg font-bold ${done ? 'line-through text-[#1B3B2B]/50' : 'text-[#1B3B2B]'}`}>
                        {d.focus}
                      </h3>
                      <p className="text-xs text-[#1B3B2B]/70">{d.exercises}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedDay(isOpen ? '' : d.day)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#1B3B2B]/15 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1B3B2B] hover:border-[#ED8053]"
                  >
                    <Play className="h-3 w-3 text-[#ED8053]" />
                    <span className="hidden sm:inline">{isOpen ? 'Hide Guide' : 'How to do'}</span>
                    {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {isOpen && (
                  <div className="border-t border-[#1B3B2B]/10 bg-[#FAF8F5] px-5 py-4 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#ED8053]">
                      Step-by-Step Guidance
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#1B3B2B]/85 list-disc pl-5">
                      {d.howToGuide.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SubscriptionGate>
  );
}
