'use client';

import React, { useRef } from 'react';
import { FileText, FileUp } from 'lucide-react';
import type { FamilyMember } from './FamilyMembersTab';

export const REPORT_TYPES = [
  'HbA1c & Fasting Blood Sugar',
  'Complete Blood Count (CBC)',
  'Lipid Profile',
  'Thyroid Panel (TSH, T3, T4)',
  'PCOD Hormone Panel (LH, FSH, AMH)',
  'Vitamin D3 & B12',
  'Liver & Kidney Function (LFT/KFT)',
  'General Blood Panel',
];

export interface LabReport {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  reportType: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  uploadedAt: string;
  status: 'pending_review' | 'reviewed';
}

interface LabReportsTabProps {
  labReports: LabReport[];
  familyMembers: FamilyMember[];
  labTitle: string;
  setLabTitle: (v: string) => void;
  labType: string;
  setLabType: (v: string) => void;
  labOwnerId: string;
  setLabOwnerId: (v: string) => void;
  uploadingLab: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function LabReportsTab({
  labReports,
  familyMembers,
  labTitle,
  setLabTitle,
  labType,
  setLabType,
  labOwnerId,
  setLabOwnerId,
  uploadingLab,
  onUpload,
}: LabReportsTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="wellness-card p-6 sm:p-8 space-y-5">
      <div>
        <h2 className="font-editorial text-xl font-bold text-[#1B3B2B]">
          Blood Lab Reports
        </h2>
        <p className="text-xs text-[#1B3B2B]/65">
          Upload PDF, JPG, PNG, or WEBP reports securely for your nutritionist.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          value={labTitle}
          onChange={(e) => setLabTitle(e.target.value)}
          placeholder="Report Title (e.g., Dec HbA1c)"
          className="rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
        />
        <select
          value={labType}
          onChange={(e) => setLabType(e.target.value)}
          className="rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
        >
          {REPORT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          value={labOwnerId}
          onChange={(e) => setLabOwnerId(e.target.value)}
          className="rounded-xl border border-[#1B3B2B]/15 bg-[#FAF8F5] px-3 py-2 text-xs outline-none focus:border-[#ED8053]"
        >
          <option value="primary">Primary Profile</option>
          {familyMembers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.fullName} ({m.relationship})
            </option>
          ))}
        </select>
      </div>

      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          onChange={onUpload}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploadingLab}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ED8053] disabled:opacity-60"
        >
          <FileUp className="h-4 w-4" />
          <span>{uploadingLab ? 'Uploading…' : 'Upload Lab Report'}</span>
        </button>
      </div>

      {labReports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#1B3B2B]/15 py-10 text-center text-xs text-[#1B3B2B]/60">
          <FileText className="mx-auto mb-2 h-6 w-6 text-[#668D2D]/60" />
          No lab reports uploaded yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {labReports.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#1B3B2B]/10 bg-[#FAF8F5] p-4"
            >
              <div>
                <p className="text-sm font-bold text-[#1B3B2B]">{r.title}</p>
                <p className="text-xs text-[#1B3B2B]/65">
                  {r.ownerName} · {r.reportType} · {r.uploadedAt}
                </p>
              </div>
              <a
                href={r.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#1B3B2B]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:border-[#668D2D]"
              >
                View File
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
