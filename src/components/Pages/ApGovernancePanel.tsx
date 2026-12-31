import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, DatabaseZap, ExternalLink, FileWarning, Globe2, Loader2, MapPin, RotateCcw } from 'lucide-react';
import { AP_DISTRICTS, AP_DISTRICT_COUNT, type ApRegion } from '../../data/apDistricts';
import {
  AP_OFFICIAL_PORTALS,
  AP_SOURCE_REGISTRY,
  type ApSourceDocument,
  type VerificationStatus,
} from '../../data/apSourceRegistry';
import { getPlatformStateConfig, type PlatformStateRuntimeConfig } from '../../data/stateConfig';
import type { MigrationPlanResult } from '../../data/migrationPlanner';
import { backendApi } from '../../services/backendApi';

export const ApGovernancePanel: React.FC = () => {
  const [config, setConfig] = useState<PlatformStateRuntimeConfig>(() => getPlatformStateConfig());
  const [docs, setDocs] = useState<ApSourceDocument[]>(AP_SOURCE_REGISTRY);
  const [docFilter, setDocFilter] = useState<'all' | VerificationStatus>('all');
  const [regionFilter, setRegionFilter] = useState<'all' | ApRegion>('all');
  const [newYearId, setNewYearId] = useState('2027-28');
  const [newYearLabel, setNewYearLabel] = useState('Academic Year 2027–28 (Upcoming AP)');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [migrationPlan, setMigrationPlan] = useState<MigrationPlanResult | null>(null);
  const [migrationNote, setMigrationNote] = useState('');

  useEffect(() => {
    backendApi.ap
      .bootstrap()
      .then((b) => {
        setConfig(b.stateConfig);
        setDocs(b.sourceRegistry);
      })
      .catch(() => undefined);
  }, []);

  const handleStateSwitch = async (activeState: 'ap' | 'tg', activeAcademicYear: string) => {
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await backendApi.superadmin.updateStateConfig({ activeState, activeAcademicYear });
      setConfig(res.stateConfig);
      setDocs(res.sourceRegistry);
      setStatusMsg(`Active state set to ${res.stateProfile.name} (${res.activeAcademicYear.id}).`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to update state configuration.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddYear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}-\d{2}$/.test(newYearId.trim())) {
      setStatusMsg('Use YYYY-YY format (e.g. 2027-28).');
      return;
    }
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await backendApi.superadmin.updateStateConfig({
        newAcademicYear: {
          id: newYearId.trim(),
          label: newYearLabel.trim() || `Academic Year ${newYearId.trim()}`,
          startDate: '2027-06-12',
          endDate: '2028-04-23',
          status: 'upcoming',
          workingDays: 229,
          holidays: 87,
        },
      });
      setConfig(res.stateConfig);
      setStatusMsg(`Added academic year ${newYearId.trim()}.`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to add academic year.');
    } finally {
      setBusy(false);
    }
  };

  const handleDocStatusChange = async (id: string, verificationStatus: VerificationStatus) => {
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await backendApi.superadmin.updateStateConfig({ sourceDocUpdate: { id, verificationStatus } });
      setDocs(res.sourceRegistry);
      setStatusMsg(`Updated ${id} status to ${verificationStatus}.`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Could not update document verification status.');
    } finally {
      setBusy(false);
    }
  };

  const handleMigration = async (mode: 'dry_run' | 'apply' | 'rollback') => {
    setBusy(true);
    setMigrationNote('');
    try {
      const res = await backendApi.superadmin.runMigration(mode);
      if (res.plan) setMigrationPlan(res.plan);
      setMigrationNote(
        mode === 'rollback'
          ? `Rollback completed (${res.restored ?? 0} documents restored).`
          : `${mode === 'dry_run' ? 'Dry-run preview' : 'Migration applied'}: ${res.plan?.summary.totalEvaluated ?? 0} records inspected, ${res.plan?.summary.preservedStudentRewards ?? 0} student reward profiles preserved, ${res.plan?.summary.personalDiaryExcluded ?? 0} private diaries strictly excluded.`
      );
    } catch (err) {
      setMigrationNote(err instanceof Error ? err.message : 'Migration run failed.');
    } finally {
      setBusy(false);
    }
  };

  const filteredDocs = docs.filter((d) => docFilter === 'all' || d.verificationStatus === docFilter);
  const filteredDistricts = AP_DISTRICTS.filter((d) => regionFilter === 'all' || d.region === regionFilter);

  return (
    <div id="superadmin-ap-governance" className="space-y-6">
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-950/60 px-4 py-2.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {statusMsg}
        </div>
      )}

      {/* State & Academic Year Controls */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900 p-5">
          <h2 className="flex items-center gap-2 text-base font-black text-white">
            <Globe2 className="h-4 w-4 text-amber-400" /> State &amp; Academic Year Engine
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-stone-800 bg-stone-950 p-3">
              <p className="text-stone-500">Active State</p>
              <p className="mt-1 text-sm font-black text-emerald-400">
                {config.activeState === 'ap' ? 'Andhra Pradesh (AP)' : 'Telangana (Legacy Archive)'}
              </p>
              <div className="mt-2 flex gap-1.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleStateSwitch('ap', config.activeAcademicYear)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-black ${
                    config.activeState === 'ap' ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                  }`}
                >
                  Andhra Pradesh
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleStateSwitch('tg', config.activeAcademicYear)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-black ${
                    config.activeState === 'tg' ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                  }`}
                >
                  TG Archive
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-stone-800 bg-stone-950 p-3">
              <p className="text-stone-500">Active Academic Year</p>
              <p className="mt-1 text-sm font-black text-amber-400">{config.activeAcademicYear}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {config.academicYears.map((y) => (
                  <button
                    key={y.id}
                    type="button"
                    disabled={busy}
                    onClick={() => void handleStateSwitch(config.activeState, y.id)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                      config.activeAcademicYear === y.id ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                    }`}
                  >
                    {y.id}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form onSubmit={handleAddYear} className="flex flex-wrap items-end gap-2 rounded-xl border border-stone-800 bg-stone-950 p-3">
            <div className="w-28">
              <label className="block text-[10px] font-bold uppercase text-stone-400">New Year</label>
              <input
                type="text"
                value={newYearId}
                onChange={(e) => setNewYearId(e.target.value)}
                placeholder="2027-28"
                className="mt-1 w-full rounded-lg border border-stone-700 bg-stone-900 px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="min-w-0 flex-1">
              <label className="block text-[10px] font-bold uppercase text-stone-400">Label</label>
              <input
                type="text"
                value={newYearLabel}
                onChange={(e) => setNewYearLabel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-700 bg-stone-900 px-2 py-1 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-black text-stone-950"
            >
              <Calendar className="h-3.5 w-3.5" /> Add Year
            </button>
          </form>
        </div>

        {/* Telangana -> AP Migration Console */}
        <div className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900 p-5">
          <h2 className="flex items-center gap-2 text-base font-black text-white">
            <DatabaseZap className="h-4 w-4 text-sky-400" /> Telangana → AP Migration &amp; Rollback Console
          </h2>
          <p className="text-xs text-stone-400">
            Idempotent diff planner: preserves all student rewards/stars/badges/completed stories and strictly excludes private student personal diaries.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleMigration('dry_run')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-black text-stone-950"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Preview Dry-Run
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleMigration('apply')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-black text-stone-950"
            >
              Apply Migration
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleMigration('rollback')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-700 bg-rose-950/70 px-3.5 py-2 text-xs font-black text-rose-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Rollback Last Apply
            </button>
          </div>
          {migrationNote && <p className="rounded-xl bg-stone-950 p-2.5 text-xs font-semibold text-amber-300">{migrationNote}</p>}
          {migrationPlan && (
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-stone-800 bg-stone-950 p-3 text-xs">
              <div>
                <span className="block text-[10px] text-stone-500">Records Evaluated</span>
                <span className="font-black text-white">{migrationPlan.summary.totalEvaluated}</span>
              </div>
              <div>
                <span className="block text-[10px] text-stone-500">Rewards Preserved</span>
                <span className="font-black text-emerald-400">{migrationPlan.summary.preservedStudentRewards}</span>
              </div>
              <div>
                <span className="block text-[10px] text-stone-500">Rollback Entries</span>
                <span className="font-black text-amber-400">{migrationPlan.rollbackManifest.length}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AP Official Portals & Source Registry */}
      <div className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-white">
              <FileWarning className="h-4 w-4 text-amber-400" /> AP Source Registry &amp; Verification Tracker ({docs.length})
            </h2>
            <p className="text-xs text-stone-400">Tracks official CSE AP, SCERT AP, Samagra Shiksha AP &amp; BSE AP verification status.</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'verified_official', 'pending_verification', 'supplementary'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setDocFilter(f)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  docFilter === f ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                }`}
              >
                {f === 'all' ? 'All' : f.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {AP_OFFICIAL_PORTALS.map((p) => (
            <a
              key={p.id}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-stone-800 bg-stone-950 p-3 text-xs hover:border-amber-500/60"
            >
              <p className="flex items-center justify-between font-black text-amber-300">
                <span>{p.name.split('(')[0].trim()}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </p>
              <p className="mt-1 text-[11px] text-stone-400">{p.scope}</p>
            </a>
          ))}
        </div>

        <div className="space-y-2">
          {filteredDocs.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-800 bg-stone-950 p-3 text-xs">
              <div className="min-w-0 flex-1">
                <p className="font-black text-white">
                  {d.title} <span className="font-normal text-stone-400">· {d.authority} ({d.academicYear})</span>
                </p>
                <p className="text-[11px] text-stone-400">{d.pendingNote || d.licenseOrUsageNotes}</p>
              </div>
              <select
                aria-label={`Verification status for ${d.title}`}
                value={d.verificationStatus}
                disabled={busy}
                onChange={(e) => void handleDocStatusChange(d.id, e.target.value as VerificationStatus)}
                className="rounded-lg border border-stone-700 bg-stone-900 px-2.5 py-1 text-[11px] font-bold text-stone-200"
              >
                <option value="verified_official">Verified Official AP</option>
                <option value="pending_verification">Pending Official Verification</option>
                <option value="supplementary">Pathana Shakthi Supplementary</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* 26 AP Districts Summary */}
      <div className="space-y-3 rounded-2xl border border-stone-800 bg-stone-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-black text-white">
            <MapPin className="h-4 w-4 text-emerald-400" /> Andhra Pradesh {AP_DISTRICT_COUNT}-District Governance Directory
          </h2>
          <div className="flex gap-1.5">
            {(['all', 'Uttarandhra', 'Coastal Andhra', 'Rayalaseema'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegionFilter(r)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  regionFilter === r ? 'bg-emerald-500 text-stone-950' : 'bg-stone-800 text-stone-300'
                }`}
              >
                {r === 'all' ? `All (${AP_DISTRICT_COUNT})` : r}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDistricts.map((d) => (
            <div key={d.id} className="rounded-xl border border-stone-800 bg-stone-950 p-3 text-xs">
              <p className="font-black text-white">
                {d.name} <span className="font-semibold text-stone-400">({d.nativeName})</span>
              </p>
              <p className="text-[11px] text-emerald-400">
                {d.region} · HQ: {d.headquarters}
              </p>
              <p className="mt-1 text-[11px] text-stone-400">{d.educationalNote}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
