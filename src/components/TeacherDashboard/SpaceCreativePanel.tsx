// Teacher / headmaster tab "Space & Creative".
//  - Space: each child's lessons and quizzes for the class, and the class's recommended topics +
//    assigned lessons (stored per school and class).
//  - Creative Studio: class challenges (create, edit, close, delete), the work children SUBMITTED
//    to them (feedback, reviewed), and projects children chose to share. Private projects and
//    drafts never reach this screen — the server only returns submitted copies and shared work.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Rocket, Palette, Trash2, Eye, Lock } from 'lucide-react';
import { ALL_GRADES } from '../../data/grades';
import { LESSONS, planFor, isForBand, type BandPlan, type ClassSpaceConfig } from '../../data/space/curriculum';
import { bandOf, classNumOf, TOPIC_IDS, tx, type TopicId } from '../../data/space/types';
import { KIND_INFO } from '../../data/creative/projects';
import { PROJECT_KINDS, type ProjectKind } from '../../data/creative/types';
import { pageById } from '../../data/creative/colouring';
import { storyText, poemText } from '../../data/creative/writing';
import { spaceApi, type SpaceClassRow } from '../../services/spaceApi';
import { creativeApi, type ClassChallenge, type SharedProject, type StaffSubmission } from '../../services/creativeApi';
import { docToPng, svgToPng } from '../creative/canvasRender';
import { posterSvg } from '../creative/PosterEditor';
import { colouringSvg } from '../creative/ColouringEditor';
import { repeatSvg } from '../creative/PatternEditor';

const TOPIC_NAMES: Record<TopicId, string> = { solar_system: 'Solar system', planets: 'Planets', sun_stars: 'Sun & stars', moon_satellites: 'Moon & satellites', earth_space: 'Earth in space', galaxies: 'Galaxies', cosmology: 'Universe & cosmology', missions: 'Space missions' };

async function previewImage(kind: ProjectKind, doc: any): Promise<string | null> {
  try {
    if (kind === 'drawing' || kind === 'painting') return docToPng(doc, 1);
    if (kind === 'poster') return await svgToPng(posterSvg(doc), doc.w, doc.h, 1);
    if (kind === 'colouring') { const pg = pageById(doc.page); return pg ? await svgToPng(colouringSvg(pg, doc.fills), 600, 600, 1) : null; }
    if (kind === 'pattern') return doc.mode === 'repeat' ? await svgToPng(repeatSvg(doc), 600, 600, 1) : docToPng(doc.canvas, 1);
  } catch { /* fall through */ }
  return null;
}
const WorkView: React.FC<{ kind: ProjectKind; doc: any; thumb: string | null; title: string }> = ({ kind, doc, thumb, title }) => {
  const [img, setImg] = useState<string | null>(null);
  useEffect(() => { let off = false; if (kind !== 'story' && kind !== 'poem') previewImage(kind, doc).then((u) => { if (!off) setImg(u); }); return () => { off = true; }; }, [kind, doc]);
  if (kind === 'story' || kind === 'poem') return <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl bg-amber-50 p-3 font-sans text-sm">{kind === 'story' ? storyText(doc) : poemText(doc)}</pre>;
  return img || thumb ? <img src={img || thumb!} alt={title} className="max-h-96 w-full rounded-xl bg-white object-contain" /> : <div className="p-4 text-slate-500">No preview.</div>;
};

const SpaceSection: React.FC<{ grade: string }> = ({ grade }) => {
  const [data, setData] = useState<{ plan: BandPlan; config: ClassSpaceConfig; students: SpaceClassRow[] } | null>(null);
  const [error, setError] = useState('');
  const [config, setConfig] = useState<ClassSpaceConfig | null>(null);
  const [saved, setSaved] = useState('');
  const band = bandOf(classNumOf(grade) || 1);
  useEffect(() => {
    setData(null); setError('');
    spaceApi.classSummary(grade).then((r) => { setData(r); setConfig(r.config); }).catch((e) => setError(e?.message || 'Could not load.'));
  }, [grade]);
  const lessons = useMemo(() => LESSONS.filter((l) => isForBand(l, band) && (!config || config.topics.includes(l.topic))), [band, config]);
  if (error) return <div className="rounded-xl bg-rose-50 p-3 text-rose-700">{error}</div>;
  if (!data || !config) return <p className="text-slate-500">Loading…</p>;
  const save = async () => {
    try { const r = await spaceApi.saveConfig(grade, config); setConfig(r.config); setSaved('Saved ✓'); } catch (e: any) { setSaved(e?.message || 'Could not save.'); }
  };
  return (
    <div className="space-y-4" data-testid="space-teacher">
      <div className="rounded-2xl bg-indigo-50 p-4">
        <h4 className="font-black text-indigo-900">{tx(data.plan.label, 'English')} — learning goals</h4>
        <ul className="mt-1 list-disc pl-5 text-sm text-slate-700">{data.plan.objectives.map((o, i) => <li key={i}>{tx(o, 'English')}</li>)}</ul>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left"><tr><th className="p-2">Roll</th><th className="p-2">Name</th><th className="p-2">Lessons done</th><th className="p-2">Quizzes passed</th><th className="p-2">Last active</th></tr></thead>
          <tbody>
            {data.students.length === 0 && <tr><td colSpan={5} className="p-3 text-slate-500">No children in this class yet.</td></tr>}
            {data.students.map((s) => (
              <tr key={s.studentId} className="border-t border-slate-100">
                <td className="p-2">{s.rollNumber}</td><td className="p-2 font-semibold">{s.name}</td>
                <td className="p-2"><div className="flex items-center gap-2"><div className="h-2 w-24 rounded bg-slate-100"><div className="h-2 rounded bg-indigo-500" style={{ width: `${s.percent}%` }} /></div>{s.lessonsDone}/{s.lessonsForClass}</div></td>
                <td className="p-2">{s.quizzesPassed}</td><td className="p-2 text-slate-500">{s.lastActive || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h4 className="font-black">Recommended topics for this class</h4>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOPIC_IDS.map((t) => (
            <label key={t} className={`flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${config.topics.includes(t) ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
              <input type="checkbox" className="sr-only" checked={config.topics.includes(t)} onChange={(e) => setConfig({ ...config, topics: e.target.checked ? [...config.topics, t] : config.topics.filter((x) => x !== t) })} />{TOPIC_NAMES[t]}
            </label>
          ))}
        </div>
        <h4 className="mt-4 font-black">Assign lessons ({config.assigned.length}/40)</h4>
        <p className="text-xs text-slate-500">Assigned lessons show at the top of the children's Space page. Nothing is hidden from them.</p>
        <div className="mt-2 grid max-h-72 gap-1 overflow-y-auto sm:grid-cols-2">
          {lessons.map((l) => (
            <label key={l.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-2 py-1 text-sm">
              <input type="checkbox" checked={config.assigned.includes(l.id)} disabled={!config.assigned.includes(l.id) && config.assigned.length >= 40}
                onChange={(e) => setConfig({ ...config, assigned: e.target.checked ? [...config.assigned, l.id] : config.assigned.filter((x) => x !== l.id) })} />
              {l.emoji} {tx(l.title, 'English')} <span className="text-xs text-slate-400">· {TOPIC_NAMES[l.topic]}</span>
            </label>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button onClick={save} className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white" data-testid="save-space-config">Save</button>
          <button onClick={() => setConfig({ topics: planFor(band).topics, assigned: [] })} className="rounded-xl bg-slate-100 px-4 py-2 font-bold">Reset to class default</button>
          <span className="text-sm font-semibold text-slate-600">{saved}</span>
        </div>
      </div>
    </div>
  );
};

const emptyForm = { title: '', description: '', kind: 'drawing' as ProjectKind, deadline: '', section: 'all', reference: '' };
const CreativeSection: React.FC<{ grade: string }> = ({ grade }) => {
  const [data, setData] = useState<{ challenges: ClassChallenge[]; sharedProjects: number; students: number } | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState<{ c: ClassChallenge; subs: StaffSubmission[] } | null>(null);
  const [shared, setShared] = useState<SharedProject[] | null>(null);
  const load = useCallback(() => creativeApi.classOverview(grade).then(setData).catch((e) => setError(e?.message || 'Could not load.')), [grade]);
  useEffect(() => { setData(null); setOpen(null); setShared(null); setError(''); load(); }, [load]);

  const submitForm = async () => {
    setMsg('');
    try {
      if (editing) await creativeApi.editChallenge(grade, editing, form); else await creativeApi.createChallenge(grade, form);
      setForm(emptyForm); setEditing(null); setMsg('Saved ✓'); load();
    } catch (e: any) { setMsg(e?.message || 'Could not save.'); }
  };
  const openSubs = async (c: ClassChallenge) => { try { const r = await creativeApi.submissions(grade, c.id); setOpen({ c, subs: r.submissions }); } catch (e: any) { setMsg(e?.message || 'Could not load.'); } };
  const review = async (s: StaffSubmission, body: { feedback?: string; reviewed?: boolean }) => {
    if (!open) return;
    try { await creativeApi.review(grade, open.c.id, s.studentId, body); setOpen({ ...open, subs: open.subs.map((x) => (x.studentId === s.studentId ? { ...x, ...body } : x)) }); load(); } catch (e: any) { setMsg(e?.message || 'Could not save.'); }
  };
  if (error) return <div className="rounded-xl bg-rose-50 p-3 text-rose-700">{error}</div>;
  if (!data) return <p className="text-slate-500">Loading…</p>;
  return (
    <div className="space-y-4" data-testid="creative-teacher">
      <p className="flex items-center gap-1 rounded-xl bg-slate-50 p-2 text-xs text-slate-600"><Lock size={14} />Children's projects are private. You see only work submitted to your challenges and projects a child chose to share with you.</p>
      {msg && <div className="rounded-xl bg-emerald-50 p-2 text-sm font-semibold text-emerald-800" role="status">{msg}</div>}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h4 className="font-black">{editing ? 'Edit challenge' : 'New class challenge'}</h4>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title (e.g. Draw your village)" maxLength={100} className="h-10 rounded-lg border px-2" data-testid="ch-title" />
          <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as ProjectKind })} disabled={!!editing} className="h-10 rounded-lg border px-2" data-testid="ch-kind">
            {PROJECT_KINDS.map((k) => <option key={k} value={k}>{KIND_INFO[k].emoji} {tx(KIND_INFO[k].name, 'English')}</option>)}
          </select>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What should the children make? (instructions)" maxLength={1000} rows={3} className="rounded-lg border p-2 sm:col-span-2" />
          <label className="text-sm">Deadline <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="ml-1 h-10 rounded-lg border px-2" data-testid="ch-deadline" /></label>
          <label className="text-sm">Section <input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} maxLength={10} className="ml-1 h-10 w-20 rounded-lg border px-2" /> <span className="text-xs text-slate-500">("all" or A, B…)</span></label>
          <input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="Reference (optional, e.g. textbook page)" maxLength={300} className="h-10 rounded-lg border px-2 sm:col-span-2" />
        </div>
        <div className="mt-3 flex gap-2">
          <button onClick={submitForm} className="rounded-xl bg-violet-600 px-4 py-2 font-bold text-white" data-testid="ch-save">{editing ? 'Save changes' : 'Create challenge'}</button>
          {editing && <button onClick={() => { setEditing(null); setForm(emptyForm); }} className="rounded-xl bg-slate-100 px-4 py-2 font-bold">Cancel</button>}
        </div>
      </div>
      <div className="space-y-2">
        {data.challenges.length === 0 && <p className="text-sm text-slate-500">No challenges yet.</p>}
        {data.challenges.map((c) => (
          <article key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3" data-testid="teacher-challenge">
            <div className="min-w-0 flex-1">
              <div className="font-bold">{KIND_INFO[c.kind].emoji} {c.title} <span className="text-xs font-semibold text-slate-500">· due {c.deadline} · section {c.section} · {c.status}</span></div>
              <div className="text-sm text-slate-600">{c.submitted}/{data.students} submitted · {c.reviewed} reviewed · {c.late} late</div>
            </div>
            <button onClick={() => openSubs(c)} className="flex items-center gap-1 rounded-xl bg-violet-100 px-3 py-2 text-sm font-bold text-violet-800" data-testid="view-submissions"><Eye size={16} />Submissions</button>
            <button onClick={() => { setEditing(c.id); setForm({ title: c.title, description: c.description, kind: c.kind, deadline: c.deadline, section: c.section || 'all', reference: c.reference }); }} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold">Edit</button>
            <button onClick={async () => { await creativeApi.editChallenge(grade, c.id, { status: c.status === 'open' ? 'closed' : 'open' }); load(); }} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold">{c.status === 'open' ? 'Close' : 'Reopen'}</button>
            <button onClick={async () => { if (window.confirm(`Delete "${c.title}"? Children's submitted copies stay stored but are no longer shown.`)) { await creativeApi.deleteChallenge(grade, c.id); load(); } }} className="rounded-xl bg-rose-50 p-2 text-rose-600" aria-label="Delete"><Trash2 size={16} /></button>
          </article>
        ))}
      </div>
      {open && (
        <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/50 p-4" data-testid="submissions">
          <div className="mb-2 flex items-center justify-between"><h4 className="font-black">Submissions — {open.c.title}</h4><button onClick={() => setOpen(null)} className="text-sm font-bold underline">Close</button></div>
          {open.subs.length === 0 && <p className="text-sm text-slate-500">Nothing submitted yet.</p>}
          <div className="grid gap-3 md:grid-cols-2">
            {open.subs.map((s) => (
              <article key={s.studentId} className="rounded-2xl bg-white p-3 shadow-sm" data-testid="submission">
                <div className="mb-2 text-sm"><b>{s.studentName}</b> · {s.projectTitle || 'Untitled'} · {new Date(s.submittedAt).toLocaleDateString('en-IN')}{s.late ? ' · ⏰ late' : ''}{s.versions > 1 ? ` · resubmitted (${s.versions})` : ''}</div>
                <WorkView kind={s.kind} doc={s.doc} thumb={s.thumb} title={s.projectTitle} />
                <textarea defaultValue={s.feedback} maxLength={1000} rows={2} placeholder="Feedback for the child" className="mt-2 w-full rounded-lg border p-2 text-sm" onBlur={(e) => { if (e.target.value !== s.feedback) review(s, { feedback: e.target.value }); }} data-testid="feedback" />
                <button onClick={() => review(s, { reviewed: !s.reviewed })} className={`mt-1 flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm font-bold ${s.reviewed ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`} data-testid="mark-reviewed"><CheckCircle2 size={16} />{s.reviewed ? 'Reviewed' : 'Mark reviewed'}</button>
              </article>
            ))}
          </div>
        </div>
      )}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between"><h4 className="font-black">Shared with you ({data.sharedProjects})</h4>
          <button onClick={() => creativeApi.shared(grade).then((r) => setShared(r.projects)).catch((e) => setMsg(e?.message || 'Could not load.'))} className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold" data-testid="load-shared">Show</button></div>
        {shared && (shared.length === 0 ? <p className="mt-2 text-sm text-slate-500">No shared projects.</p> : (
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {shared.map((p) => <article key={p.id} className="rounded-xl bg-slate-50 p-2"><div className="mb-1 truncate text-sm"><b>{p.studentName}</b> · {KIND_INFO[p.kind].emoji} {p.title || 'Untitled'}</div><WorkView kind={p.kind} doc={p.doc} thumb={p.thumb} title={p.title} /></article>)}
          </div>
        ))}
      </div>
    </div>
  );
};

const SpaceCreativePanel: React.FC<{ grade: string; grades?: string[]; onSelectGrade?: (g: string) => void }> = ({ grade, grades = ALL_GRADES as unknown as string[], onSelectGrade }) => {
  const [part, setPart] = useState<'space' | 'creative'>('space');
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setPart('space')} aria-pressed={part === 'space'} className={`flex items-center gap-1 rounded-xl px-4 py-2 font-bold ${part === 'space' ? 'bg-indigo-600 text-white' : 'bg-white shadow-sm'}`}><Rocket size={18} />Space & Universe</button>
        <button onClick={() => setPart('creative')} aria-pressed={part === 'creative'} className={`flex items-center gap-1 rounded-xl px-4 py-2 font-bold ${part === 'creative' ? 'bg-violet-600 text-white' : 'bg-white shadow-sm'}`} data-testid="tab-creative"><Palette size={18} />Creative Studio</button>
        {onSelectGrade && (
          <select value={grade} onChange={(e) => onSelectGrade(e.target.value)} className="ml-auto h-10 rounded-xl border bg-white px-2 font-semibold" aria-label="Class">
            {grades.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        )}
      </div>
      {part === 'space' ? <SpaceSection grade={grade} /> : <CreativeSection grade={grade} />}
    </div>
  );
};
export default SpaceCreativePanel;
