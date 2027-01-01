'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Video, CheckCircle2, Clock, Loader2 } from 'lucide-react';

interface ReviewRequest {
  id: string;
  status: string;
  preferred_time: string | null;
  room_url: string | null;
}

export default function ReviewCallButton() {
  const supabase = createClient();
  const [isEligible, setIsEligible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('Client');
  const [assignedCoachId, setAssignedCoachId] = useState<string | null>(null);
  const [planName, setPlanName] = useState<string | null>(null);
  const [latestRequest, setLatestRequest] = useState<ReviewRequest | null>(null);
  const [preferredTime, setPreferredTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, role, is_active_client, coach_id')
        .eq('id', user.id)
        .single();

      if (profile?.full_name) setClientName(profile.full_name);

      // Check latest approved order to know assigned coach & plan
      const { data: order } = await supabase
        .from('payment_orders')
        .select('referral_code, plan_name, status')
        .eq('user_id', user.id)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (order) {
        setPlanName(order.plan_name || null);
        if (order.referral_code?.toUpperCase().startsWith('KN-')) {
          setAssignedCoachId(order.referral_code.toUpperCase());
        }
      } else if (profile?.coach_id) {
        setAssignedCoachId(profile.coach_id);
      }

      const eligible =
        profile?.is_active_client === true ||
        profile?.role === 'admin' ||
        profile?.role === 'coach' ||
        Boolean(order);

      setIsEligible(eligible);

      if (eligible) {
        const { data: reqData } = await supabase
          .from('review_call_requests')
          .select('id, status, preferred_time, room_url')
          .eq('client_id', user.id)
          .in('status', ['pending', 'scheduled'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (reqData) setLatestRequest(reqData);
      }

      setLoading(false);
    }

    load();
  }, [supabase]);

  async function handleSubmitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !userId) return;
    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('review_call_requests')
        .insert({
          client_id: userId,
          client_name: clientName,
          coach_id: assignedCoachId,
          plan_name: planName,
          preferred_time: preferredTime.trim() || 'Next available slot',
          status: 'pending',
        })
        .select('id, status, preferred_time, room_url')
        .single();

      if (!error && data) {
        setLatestRequest(data);
        setShowForm(false);
        setPreferredTime('');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !isEligible) return null;

  // Case 1: Coach already started/scheduled the Daily.co room!
  if (latestRequest?.room_url) {
    return (
      <a
        href={latestRequest.room_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-[#668D2D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B3B2B]"
      >
        <Video className="h-4 w-4" />
        Join Live Review Call
      </a>
    );
  }

  // Case 2: Request is pending with assigned coach
  if (latestRequest?.status === 'pending') {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-[#668D2D]/30 bg-[#668D2D]/10 px-4 py-2 text-xs font-semibold text-[#1B3B2B]">
        <Clock className="h-3.5 w-3.5 text-[#668D2D]" />
        Review Call Requested {assignedCoachId ? `(Coach ${assignedCoachId})` : ''}
      </div>
    );
  }

  // Case 3: Request form open
  if (showForm) {
    return (
      <form
        onSubmit={handleSubmitRequest}
        className="mt-2 flex flex-wrap items-center gap-2 rounded-2xl border border-[#1B3B2B]/15 bg-white p-3"
      >
        <input
          value={preferredTime}
          onChange={(e) => setPreferredTime(e.target.value)}
          placeholder="Preferred time (e.g., Tomorrow 7 PM IST)"
          className="flex-1 rounded-xl border border-[#1B3B2B]/20 px-3 py-1.5 text-xs outline-none focus:border-[#1B3B2B]"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-1.5 text-xs font-semibold text-[#FAF8F5] disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          Send Request
        </button>
        <button
          type="button"
          onClick={() => setShowForm(false)}
          className="text-xs font-medium text-[#1B3B2B]/60 hover:underline"
        >
          Cancel
        </button>
      </form>
    );
  }

  // Default button
  return (
    <button
      type="button"
      onClick={() => setShowForm(true)}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#ED8053]"
    >
      <Video className="h-4 w-4" />
      Request a Review Call
    </button>
  );
}
