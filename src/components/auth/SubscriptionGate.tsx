
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import RazorpayPayButton from '@/components/payments/RazorpayPayButton';

export default function SubscriptionGate({
  featureName = 'Meal Plate & Macro Tracker',
  children,
}: {
  featureName?: string;
  children: React.ReactNode;
}) {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  useEffect(() => {
    const tier = localStorage.getItem('kh_subscription_tier');
    setHasAccess(tier === 'app_subscription' || tier === 'clinical_package');
  }, []);

  if (hasAccess === null) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md items-center justify-center px-4 text-sm text-[#1B3B2B]/60">
        Checking subscription access…
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="wellness-card p-8 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ED8053]/15 text-[#ED8053]">
            <Lock className="h-7 w-7" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D]/10 px-3 py-1 text-xs font-semibold text-[#668D2D]">
            <Sparkles className="h-3.5 w-3.5" />
            Paid Subscribers Only
          </span>

          <h1 className="font-editorial text-2xl font-bold text-[#1B3B2B]">
            Unlock {featureName}
          </h1>

          <p className="text-xs leading-relaxed text-[#1B3B2B]/75">
            Track your everyday meal plates, calories, 40:30:30 macros &amp; 30g/day fiber
            plus get full access to Premium Learning Hub updates — even without a 1-on-1
            coaching package.
          </p>

          <ul className="mx-auto max-w-xs space-y-2 text-left text-xs text-[#1B3B2B]/80">
            {[
              'Everyday Meal Plate Photo & Macro Tracking',
              'Daily Calorie, Protein, Carbs, Fat & Fiber Check',
              'Premium Learning Hub & Clinical Health Updates',
              'Upgrade to 1-on-1 Coaching Anytime',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#668D2D]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2.5 pt-2">
            <RazorpayPayButton
              label="Subscribe App Access — ₹499 / month"
              packageTitle="Kavyasnutrition App Subscription (Monthly)"
              amount={499}
              currency="INR"
              planType="app_subscription"
              onSuccess={() => setHasAccess(true)}
            />

            <Link
              href="/plans"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#1B3B2B]/15 px-5 py-2.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#FAF8F5]"
            >
              <span>Or Explore 8 Full Clinical Packages</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
