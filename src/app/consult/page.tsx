
'use client';

import { useState } from 'react';
import { Video, Copy, Check, MessageCircle, Loader2 } from 'lucide-react';

export default function ConsultPage() {
  const [clientName, setClientName] = useState('');
  const [roomUrl, setRoomUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreateRoom() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/consult/create-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start room');
      setRoomUrl(data.roomUrl);
    } catch (err: any) {
      setError(err?.message || 'Failed to create consultation room.');
    } finally {
      setLoading(false);
    }
  }

  function handleCopyLink() {
    if (!roomUrl) return;
    navigator.clipboard.writeText(roomUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const whatsappShareUrl = roomUrl
    ? `https://wa.me/?text=${encodeURIComponent(
        `Hi ${clientName || ''}, your 1-on-1 consultation with Kavyasnutrition Hub is ready! Join here (works on mobile & laptop, no app needed): ${roomUrl}`
      )}`
    : '#';

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-10 text-[#1B3B2B] sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#668D2D]">
              <Video className="h-3.5 w-3.5" />
              In-App Consultation
            </p>
            <h1 className="mt-1 text-3xl font-extrabold">Audio &amp; Video Studio</h1>
            <p className="mt-1 text-sm text-[#1B3B2B]/70">
              Start a private 1-on-1 clinical consultation directly inside Kavyasnutrition Hub.
            </p>
          </div>
        </div>

        {!roomUrl ? (
          <div className="max-w-lg rounded-3xl border border-[#1B3B2B]/10 bg-white p-6 shadow-sm sm:p-8">
            <label className="mb-1.5 block text-xs font-semibold">
              Client Name (optional)
            </label>
            <input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g., Priya"
              className="w-full rounded-xl border border-[#1B3B2B]/20 px-4 py-2.5 text-sm outline-none focus:border-[#1B3B2B]"
            />

            {error && (
              <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleCreateRoom}
              disabled={loading}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#1B3B2B]/90 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Private Room...
                </>
              ) : (
                <>
                  <Video className="h-4 w-4" />
                  Start New Consultation Room
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Share Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1B3B2B]/10 bg-white p-4">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#668D2D]">
                  Share With Client (Expires in 2 Hours)
                </p>
                <p className="truncate text-sm font-medium">{roomUrl}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B]/20 px-4 py-2 text-xs font-semibold hover:bg-[#FAF8F5]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#668D2D]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy Link'}
                </button>
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#668D2D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#668D2D]/90"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Send on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setRoomUrl(null)}
                  className="rounded-full border border-[#ED8053]/40 px-4 py-2 text-xs font-semibold text-[#ED8053] hover:bg-[#ED8053]/10"
                >
                  End Room
                </button>
              </div>
            </div>

            {/* Embedded Daily.co Call */}
            <div className="overflow-hidden rounded-3xl border border-[#1B3B2B]/10 bg-black shadow-sm">
              <iframe
                src={roomUrl}
                allow="camera; microphone; fullscreen; speaker; display-capture"
                className="h-[70vh] min-h-[500px] w-full border-0"
                title="Kavyasnutrition Hub Consultation"
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
