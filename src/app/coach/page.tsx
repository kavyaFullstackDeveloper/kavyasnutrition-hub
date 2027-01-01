'use client';

import React, { useMemo, useState } from 'react';
import CoachReviewRequests from '@/components/CoachReviewRequests';
import {
  Leaf,
  Users,
  Bell,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  Search,
  Sparkles,
  FileText,
  Send,
} from 'lucide-react';

type TeamRoleView = 'lead_nutritionist' | 'junior_nutritionist' | 'partner_lead';

interface CoachClient {
  id: string;
  name: string;
  teamName: string;
  assignedCoach: string;
  goal: string;
  bmi: number;
  dailyTargetKcal: number;
  todayKcal: number;
  todayFiberG: number;
  todayProteinG: number;
  targetProteinG: number;
  status: 'on_track' | 'needs_review' | 'alert';
  lastMealNote: string;
}

interface CoachAlertItem {
  id: string;
  clientName: string;
  coachName: string;
  type: 'low_fiber' | 'high_calorie' | 'lab_uploaded' | 'review_requested';
  severity: 'info' | 'warning' | 'critical';
  message: string;
  isRead: boolean;
  timeAgo: string;
}

const INITIAL_CLIENTS: CoachClient[] = [
  {
    id: 'c-1',
    name: 'Ananya Rao',
    teamName: "Kavya's Core Team",
    assignedCoach: 'Kavya Yadla (Lead)',
    goal: 'Diabetes Remission',
    bmi: 28.4,
    dailyTargetKcal: 1450,
    todayKcal: 1380,
    todayFiberG: 28.5,
    todayProteinG: 102,
    targetProteinG: 109,
    status: 'on_track',
    lastMealNote: 'Lunch: Foxtail millet + toor dal + bendakaya fry (1-2-3 sequenced).',
  },
  {
    id: 'c-2',
    name: 'Priya Sharma',
    teamName: "Kavya's Core Team",
    assignedCoach: 'Meghana (Junior)',
    goal: 'PCOD & Fertility',
    bmi: 26.9,
    dailyTargetKcal: 1400,
    todayKcal: 1590,
    todayFiberG: 14.0,
    todayProteinG: 62,
    targetProteinG: 105,
    status: 'alert',
    lastMealNote: 'Missed evening seed cycling + low vegetable volume at lunch.',
  },
  {
    id: 'c-3',
    name: 'Harika Devi',
    teamName: "Kavya's Core Team",
    assignedCoach: 'Meghana (Junior)',
    goal: 'Postpartum / Lactating',
    bmi: 25.1,
    dailyTargetKcal: 1750,
    todayKcal: 1680,
    todayFiberG: 24.0,
    todayProteinG: 112,
    targetProteinG: 131,
    status: 'needs_review',
    lastMealNote: 'Uploaded new CBC & Iron panel PDF for review.',
  },
  {
    id: 'c-4',
    name: 'Deepak Nair',
    teamName: 'Hyderabad Partner Team',
    assignedCoach: 'Dr. Sneha (Partner Lead)',
    goal: 'Fat Loss',
    bmi: 31.2,
    dailyTargetKcal: 1850,
    todayKcal: 1790,
    todayFiberG: 26.0,
    todayProteinG: 128,
    targetProteinG: 139,
    status: 'on_track',
    lastMealNote: 'Completed 10-min post-meal walk after dinner.',
  },
];

const INITIAL_ALERTS: CoachAlertItem[] = [
  {
    id: 'a-1',
    clientName: 'Priya Sharma',
    coachName: 'Meghana (Junior)',
    type: 'low_fiber',
    severity: 'warning',
    message: 'Fiber at 14g vs 30g/day goal. Add raw salad + ground flax seeds.',
    isRead: false,
    timeAgo: '12m ago',
  },
  {
    id: 'a-2',
    clientName: 'Priya Sharma',
    coachName: 'Meghana (Junior)',
    type: 'high_calorie',
    severity: 'critical',
    message: 'Daily intake (1,590 kcal) exceeded 1,400 kcal clinical target.',
    isRead: false,
    timeAgo: '18m ago',
  },
  {
    id: 'a-3',
    clientName: 'Harika Devi',
    coachName: 'Meghana (Junior)',
    type: 'lab_uploaded',
    severity: 'info',
    message: 'Uploaded CBC & Vitamin D3 lab report for clinical sign-off.',
    isRead: false,
    timeAgo: '1h ago',
  },
];

export default function CoachPanelPage() {
  const [roleView, setRoleView] = useState<TeamRoleView>('lead_nutritionist');
  const [searchQuery, setSearchQuery] = useState('');
  const [alerts, setAlerts] = useState<CoachAlertItem[]>(INITIAL_ALERTS);
  const [selectedClient, setSelectedClient] = useState<CoachClient | null>(INITIAL_CLIENTS[1]);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState<string | null>(null);

  const visibleClients = useMemo(() => {
    return INITIAL_CLIENTS.filter((c) => {
      const roleMatch =
        roleView === 'lead_nutritionist'
          ? c.teamName === "Kavya's Core Team"
          : roleView === 'junior_nutritionist'
          ? c.assignedCoach.includes('Junior')
          : c.teamName === 'Hyderabad Partner Team';

      const q = searchQuery.toLowerCase();
      const searchMatch =
        c.name.toLowerCase().includes(q) ||
        c.goal.toLowerCase().includes(q) ||
        c.assignedCoach.toLowerCase().includes(q);

      return roleMatch && searchMatch;
    });
  }, [roleView, searchQuery]);

  const unreadAlertsCount = alerts.filter((a) => !a.isRead).length;

  const markAlertRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)));
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !feedbackText.trim()) return;
    setFeedbackSent(`Feedback sent to ${selectedClient.name} & logged in client timeline.`);
    setFeedbackText('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B]/10 px-3 py-1 text-xs font-semibold text-[#1B3B2B]">
            <Leaf className="h-3.5 w-3.5 text-[#668D2D]" />
            Multi-Team Clinical Workspace
          </span>
          <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B3B2B] sm:text-4xl">
            Nutritionist Panel
          </h1>
          <p className="mt-1 text-sm text-[#1B3B2B]/70">
            Audit meal plates, resolve automated fiber/calorie alerts, and supervise
            junior &amp; partner nutritionist rosters.
          </p>
        </div>

        {/* Role View Switcher */}
        <div className="inline-flex flex-wrap rounded-full border border-[#1B3B2B]/10 bg-white p-1 shadow-sm">
          {[
            { id: 'lead_nutritionist', label: "Kavya's Core Team (Lead)" },
            { id: 'junior_nutritionist', label: 'Junior Coach View' },
            { id: 'partner_lead', label: 'Parallel Partner Team' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleView(tab.id as TeamRoleView)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                roleView === tab.id
                  ? 'bg-[#1B3B2B] text-white'
                  : 'text-[#1B3B2B]/70 hover:text-[#1B3B2B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Active Clients', value: String(visibleClients.length), icon: Users, color: 'text-[#1B3B2B]' },
          { label: 'Unread Alerts', value: String(unreadAlertsCount), icon: Bell, color: 'text-[#ED8053]' },
          { label: 'Avg Compliance', value: '84%', icon: ShieldCheck, color: 'text-[#668D2D]' },
          { label: 'Labs Pending', value: '1', icon: FileText, color: 'text-[#1B3B2B]' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="wellness-card p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#1B3B2B]/65">{kpi.label}</p>
                <p className={`mt-1 font-editorial text-2xl font-bold ${kpi.color}`}>
                  {kpi.value}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#1B3B2B]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Client Roster + Feedback / Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Client Roster */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
              Client Roster ({visibleClients.length})
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B3B2B]/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search client or goal…"
                className="w-full rounded-full border border-[#1B3B2B]/15 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#ED8053]"
              />
            </div>
          </div>

          {visibleClients.length === 0 ? (
            <div className="wellness-card p-10 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-[#1B3B2B]/25" />
              <p className="mt-2 text-xs text-[#1B3B2B]/65">
                No clients match this filter in the current team view.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleClients.map((client) => {
                const isSelected = selectedClient?.id === client.id;
                return (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => {
                      setSelectedClient(client);
                      setFeedbackSent(null);
                    }}
                    className={`wellness-card w-full p-4 text-left transition ${
                      isSelected
                        ? 'border-[#ED8053] ring-1 ring-[#ED8053]/30'
                        : 'hover:border-[#668D2D]/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-editorial text-lg font-bold text-[#1B3B2B]">
                          {client.name}
                        </h3>
                        <p className="text-xs text-[#1B3B2B]/65">
                          {client.goal} · BMI {client.bmi} · Coach: {client.assignedCoach}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          client.status === 'alert'
                            ? 'bg-[#ED8053]/15 text-[#D96A3D]'
                            : client.status === 'needs_review'
                            ? 'bg-[#1B3B2B]/10 text-[#1B3B2B]'
                            : 'bg-[#668D2D]/15 text-[#668D2D]'
                        }`}
                      >
                        {client.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#FAF8F5] p-2.5 text-center text-xs">
                      <div>
                        <p className="text-[10px] text-[#1B3B2B]/55">Calories</p>
                        <p className="font-bold text-[#1B3B2B]">
                          {client.todayKcal}/{client.dailyTargetKcal}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#D96A3D]">Protein</p>
                        <p className="font-bold text-[#D96A3D]">
                          {client.todayProteinG}/{client.targetProteinG}g
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#668D2D]">Fiber</p>
                        <p className="font-bold text-[#668D2D]">
                          {client.todayFiberG}/30g
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Review Call Requests + Quick Feedback + Live Coach Alerts */}
        <div className="lg:col-span-5 space-y-6">
          <CoachReviewRequests />

          {/* Selected Client Coach Feedback Box */}
          {selectedClient && (
            <div className="wellness-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-lg font-bold text-[#1B3B2B] flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#ED8053]" />
                  <span>Quick Feedback: {selectedClient.name}</span>
                </h2>
              </div>
              <p className="rounded-xl bg-[#FAF8F5] p-3 text-xs text-[#1B3B2B]/80 border border-[#1B3B2B]/5">
                {selectedClient.lastMealNote}
              </p>

              <form onSubmit={handleSendFeedback} className="space-y-3">
                <textarea
                  rows={3}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Write clinical guidance (e.g., add 15g ground flax seeds + 10-min walk)…"
                  className="w-full rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] p-3 text-xs outline-none focus:border-[#ED8053]"
                />
                {feedbackSent && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#668D2D]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{feedbackSent}</span>
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B3B2B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#27533D]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Coach Note</span>
                </button>
              </form>
            </div>
          )}

          {/* Live Alerts Inbox */}
          <div className="wellness-card p-5 space-y-4">
            <h2 className="font-editorial text-lg font-bold text-[#1B3B2B] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#ED8053]" />
              <span>Clinical Alert Queue ({unreadAlertsCount})</span>
            </h2>

            <div className="space-y-2.5">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-2xl border p-3.5 text-xs transition ${
                    alert.isRead
                      ? 'border-[#1B3B2B]/10 bg-[#FAF8F5]/60 opacity-70'
                      : alert.severity === 'critical'
                      ? 'border-[#ED8053]/40 bg-[#ED8053]/10'
                      : 'border-[#668D2D]/30 bg-[#668D2D]/5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertTriangle
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          alert.severity === 'critical'
                            ? 'text-[#ED8053]'
                            : 'text-[#668D2D]'
                        }`}
                      />
                      <div>
                        <p className="font-bold text-[#1B3B2B]">
                          {alert.clientName}{' '}
                          <span className="font-normal text-[#1B3B2B]/60">
                            · {alert.timeAgo}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[#1B3B2B]/80">{alert.message}</p>
                      </div>
                    </div>
                    {!alert.isRead && (
                      <button
                        type="button"
                        onClick={() => markAlertRead(alert.id)}
                        className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#1B3B2B] border border-[#1B3B2B]/15 hover:border-[#668D2D]"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
