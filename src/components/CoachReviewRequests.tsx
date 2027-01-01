
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Video, Clock, CheckCircle2, Loader2 } from 'lucide-react';

interface CallRequest {
  id: string;
  client_name: string;
  coach_id: string | null;
  plan_name: string | null;
  preferred_time: string | null;
  status: string;
  room_url: string | null;
  created_at: string;
}

export default function CoachReviewRequests() {
  const supabase = createClient();
  const [requests, setRequests] = useState<CallRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  async function loadRequests() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('review_call_requests')
      .select('*')
      .in('status', ['pending', 'scheduled'])
      .order('created_at', { ascending: false });

    setRequests((data as CallRequest[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    loadRequests();
  }, [supabase]);

  async function handleStartCall(req: CallRequest) {
    if (!supabase) return;
    setCreatingId(req.id);
    try {
      // 1. Create private Daily.co room
      const res = await fetch('/api/consult/create-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientName: req.client_name }),
      });
      const data = await res.json();
      if (!res.ok || !data.roomUrl) {
        alert(data?.error || 'Could not create Daily room.');
        return;
      }

      // 2. Save room_url into review_call_requests (client sees "Join Live Review Call" immediately)
      await supabase
        .from('review_call_requests')
        .update({ room_url: data.roomUrl, status: 'scheduled' })
        .eq('id', req.id);

      await loadRequests();
      window.open(data.roomUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setCreatingId(null);
    }
  }

  async function handleMarkDone(id: string) {
    if (!supabase) return;
    await supabase
      .from('review_call_requests')
      .update({ status: 'completed' })
      .eq('id', id);
    loadRequests();
  }

  if (loading) return null;

  return (
    <div className="rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#668D2D]">
            In-App Notifications
          </p>
          <h2 className="text-lg font-bold text-[#1B3B2B]">
            Review Call Requests ({requests.length})
          </h2>
        </div>
      </div>

      {requests.length === 0 ? (
        <p className="text-sm text-[#1B3B2B]/60">No pending review call requests right now.</p>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1B3B2B]/10 bg-[#FAF8F5] p-4"
            >
              <div>
                <p className="text-sm font-bold text-[#1B3B2B]">
                  {req.client_name}
                  {req.plan_name ? (
                    <span className="ml-2 rounded-full bg-[#668D2D]/15 px-2 py-0.5 text-[10px] font-semibold text-[#1B3B2B]">
                      {req.plan_name}
                    </span>
                  ) : null}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#1B3B2B]/70">
                  <Clock className="h-3.5 w-3.5 text-[#ED8053]" />
                  {req.preferred_time || 'Next available slot'}
                  {req.coach_id ? ` • ${req.coach_id}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {req.room_url ? (
                  <>
                    <a
                      href={req.room_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Join Call
                    </a>
                    <button
                      type="button"
                      onClick={() => handleMarkDone(req.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#1B3B2B]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#1B3B2B]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleStartCall(req)}
                    disabled={creatingId === req.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-[#FAF8F5] disabled:opacity-60"
                  >
                    {creatingId === req.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Video className="h-3.5 w-3.5" />
                    )}
                    Start Review Call
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
