// Admin Content Governance Panel for Human Body Explorer.
// Lets authorized School Admins / Superadmins inspect & update review status, publication state,
// language coverage (EN/TE/HI), and approved 3D/2D educational asset licenses.

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Globe, ShieldCheck } from 'lucide-react';
import {
  DEFAULT_CONTENT_GOVERNANCE,
  type ContentGovernanceRecord,
  type ReviewStatus,
} from '../../data/humanBody';
import { humanBodyApi } from '../../services/humanBodyApi';
import { HumanBodyIcon } from '../humanBody/HumanBodyIcon';

export const HumanBodyAdminPanel: React.FC = () => {
  const [records, setRecords] = useState<ContentGovernanceRecord[]>(DEFAULT_CONTENT_GOVERNANCE);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    humanBodyApi.adminGetContent().then((res) => {
      if (alive && res?.records?.length) setRecords(res.records);
    });
    return () => {
      alive = false;
    };
  }, []);

  const updateRecord = async (rec: ContentGovernanceRecord, status: ReviewStatus, published: boolean) => {
    setSavingId(rec.id);
    setNotice(null);
    try {
      const res = await humanBodyApi.adminUpdateContent({
        id: rec.id,
        status,
        published,
      });
      if (res?.records) setRecords(res.records);
      setNotice(`Updated "${rec.title}" (${status}, ${published ? 'Published' : 'Unpublished'}).`);
    } catch (e: any) {
      setNotice(e?.message || 'Could not update governance record.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <HumanBodyIcon size={32} />
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Human Body Explorer — Content Review, Translations & 3D Assets
            </h3>
            <p className="text-xs text-slate-500">
              Manage curriculum approval status, publication availability, multilingual coverage, and verified 3D/2D assets.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800 border border-emerald-200">
          <ShieldCheck className="h-4 w-4" />
          NCERT / SCERT Classes 1–10 Reviewed
        </span>
      </div>

      {notice && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-900">
          {notice}
        </div>
      )}

      <div className="space-y-3">
        {records.map((rec) => (
          <div
            key={rec.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:flex-row md:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-extrabold text-slate-900">{rec.title}</h4>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200">
                  v{rec.version}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800">
                  <Globe className="h-3 w-3" />
                  {rec.languages.join(' · ')}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                <strong>Source:</strong> {rec.source} · <strong>Reviewer:</strong> {rec.reviewer} ({rec.reviewDate})
              </p>
              <p className="text-[11px] text-slate-500">
                <strong>3D/2D Asset:</strong> {rec.assetType} — <em>{rec.assetLicense}</em>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={`Review status for ${rec.title}`}
                value={rec.status}
                disabled={savingId === rec.id}
                onChange={(e) => void updateRecord(rec, e.target.value as ReviewStatus, rec.published)}
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
              >
                <option value="approved">Approved</option>
                <option value="needs_review">Needs Review</option>
                <option value="draft">Draft</option>
                <option value="retired">Retired</option>
              </select>

              <button
                type="button"
                disabled={savingId === rec.id}
                onClick={() => void updateRecord(rec, rec.status, !rec.published)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  rec.published
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {rec.published ? 'Published' : 'Unpublished'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
