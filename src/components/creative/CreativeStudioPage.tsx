// Creative Studio: home, the seven studios, My Projects, My Gallery, Challenges and Achievements.
// URLs: /creative, /creative/<section>, /creative/<kind>/new[?pattern=mandala][&challenge=id], /creative/<kind>/<projectId>.
// Everything a child makes is private; sharing with the teacher or submitting to a challenge is
// the child's own choice, per project.
import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Copy, Grid2x2, List, Lock, Pencil, Search, Send, Share2, Trash2, Trophy, Users } from 'lucide-react';
import type { Student } from '../../types';
import { kidPrefs, uiLangOf } from '../../services/kidPrefs';
import { offlineStorage } from '../../services/offlineStorage';
import { STUDENT_UPDATED_EVENT } from '../../services/progressSync';
import { creativeApi, localDrafts, type ClassChallenge, type MySubmission } from '../../services/creativeApi';
import { LanguageSwitch } from '../easy/EasyBits';
import { KIND_INFO, type Achievement, type BuiltInChallenge } from '../../data/creative/projects';
import { PATTERN_KINDS } from '../../data/creative/patterns';
import { POEM_PROMPTS, STORY_PROMPTS } from '../../data/creative/writing';
import { ct, type CreativeStringKey } from '../../data/creative/strings';
import { bandOf, classNumOf, PROJECT_KINDS, tx, type ProjectKind, type ProjectSummary, type UiLang } from '../../data/creative/types';
import type { PatternStart } from './PatternEditor';
import { PaletteIcon } from '../space/SpaceIcon';

const DrawingEditor = lazy(() => import('./DrawingEditor'));
const WritingEditor = lazy(() => import('./WritingEditor'));
const PosterEditor = lazy(() => import('./PosterEditor'));
const ColouringEditor = lazy(() => import('./ColouringEditor'));
const PatternEditor = lazy(() => import('./PatternEditor'));

type Section = 'home' | ProjectKind | 'challenges' | 'projects' | 'gallery' | 'achievements';
// `key` keeps the open editor mounted when a new project gets its id after the first save.
type Route = { section: Section } | { edit: ProjectKind; id: string | null; pattern?: PatternStart; challenge?: string | null; key?: string };
const SECTION_KEYS: Record<Exclude<Section, 'home'>, CreativeStringKey> = {
  drawing: 's_drawing', painting: 's_painting', story: 's_story', poem: 's_poem', poster: 's_poster', colouring: 's_colouring', pattern: 's_pattern',
  challenges: 's_challenges', projects: 's_projects', gallery: 's_gallery', achievements: 's_achievements',
};
const SECTION_STYLE: Record<Exclude<Section, 'home'>, string> = {
  drawing: 'from-sky-400 to-blue-500', painting: 'from-pink-400 to-rose-500', story: 'from-amber-400 to-orange-500', poem: 'from-fuchsia-400 to-purple-500',
  poster: 'from-emerald-400 to-teal-500', colouring: 'from-yellow-300 to-amber-400', pattern: 'from-indigo-400 to-violet-500', challenges: 'from-orange-400 to-red-500',
  projects: 'from-slate-400 to-slate-600', gallery: 'from-cyan-400 to-sky-600', achievements: 'from-lime-400 to-green-600',
};
const SECTION_EMOJI: Record<Exclude<Section, 'home'>, string> = { ...Object.fromEntries(PROJECT_KINDS.map((k) => [k, KIND_INFO[k].emoji])) as Record<ProjectKind, string>, challenges: '🏆', projects: '🗂️', gallery: '🖼️', achievements: '🏅' };

export function parseCreativePath(path: string, search = ''): Route {
  const parts = path.replace(/^\/creative\/?/, '').split('/').filter(Boolean);
  const q = new URLSearchParams(search);
  if (parts.length >= 2 && (PROJECT_KINDS as string[]).includes(parts[0])) {
    const pattern = q.get('pattern') as PatternStart | null;
    return { edit: parts[0] as ProjectKind, id: parts[1] === 'new' ? null : parts[1], pattern: pattern && ['repeat', 'mandala', 'symmetry', 'geometric'].includes(pattern) ? pattern : undefined, challenge: q.get('challenge') };
  }
  const s = parts[0] as Section;
  return { section: s && s in SECTION_KEYS ? s : 'home' };
}
export function creativePath(r: Route): string {
  if ('edit' in r) {
    const q = new URLSearchParams();
    if (r.pattern) q.set('pattern', r.pattern);
    if (r.challenge) q.set('challenge', r.challenge);
    return `/creative/${r.edit}/${r.id || 'new'}${q.toString() ? `?${q}` : ''}`;
  }
  return r.section === 'home' ? '/creative' : `/creative/${r.section}`;
}

const when = (iso: string, L: UiLang) => { try { return new Date(iso).toLocaleDateString(L === 'Telugu' ? 'te-IN' : L === 'Hindi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }); } catch { return iso.slice(0, 10); } };

const Thumb: React.FC<{ p: ProjectSummary; className?: string }> = ({ p, className = '' }) => (
  p.thumb ? <img src={p.thumb} alt="" className={`aspect-[4/3] w-full bg-white object-contain ${className}`} loading="lazy" />
    : <div className={`flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br ${SECTION_STYLE[p.kind]} text-5xl ${className}`} aria-hidden>{KIND_INFO[p.kind].emoji}</div>
);

const CreativeStudioPage: React.FC<{ student: Student; onBack: () => void; onStudentChanged?: () => void }> = ({ student, onBack, onStudentChanged }) => {
  const [lang, setLang] = useState<UiLang>(uiLangOf(student));
  const L = lang;
  const [route, setRouteState] = useState<Route>(() => parseCreativePath(window.location.pathname, window.location.search));
  const go = useCallback((r: Route, replace = false) => {
    const url = creativePath(r);
    if (window.location.pathname + window.location.search !== url) window.history[replace ? 'replaceState' : 'pushState']({ view: 'creative' }, '', url);
    setRouteState(r);
    window.scrollTo({ top: 0 });
  }, []);
  useEffect(() => {
    const h = () => { if (window.location.pathname.startsWith('/creative')) setRouteState(parseCreativePath(window.location.pathname, window.location.search)); };
    window.addEventListener('popstate', h);
    return () => window.removeEventListener('popstate', h);
  }, []);

  const classNum = classNumOf(student.grade) || 1;
  const band = bandOf(classNum);
  const firstName = (student.name || '').split(' ')[0];

  if ('edit' in route) {
    const common = { student, lang: L, projectId: route.id, challengeId: route.challenge || null, onStudentChanged,
      onBack: () => go({ section: route.edit === 'drawing' || route.edit === 'painting' || route.edit === 'story' || route.edit === 'poem' || route.edit === 'poster' || route.edit === 'colouring' || route.edit === 'pattern' ? 'projects' : 'home' }),
      onSaved: (id: string) => { if (!route.id) go({ ...route, id, pattern: undefined, key: route.key || 'new' }, true); } };
    const editorKey = route.key || route.id || 'new';
    return (
      <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white" data-testid="creative-page">
        <Suspense fallback={<div className="p-10 text-center text-slate-500">{ct(L, 'loading')}</div>}>
          {(route.edit === 'drawing' || route.edit === 'painting') && <DrawingEditor key={editorKey} {...common} kind={route.edit} />}
          {(route.edit === 'story' || route.edit === 'poem') && <WritingEditor key={editorKey} {...common} kind={route.edit} />}
          {route.edit === 'poster' && <PosterEditor key={editorKey} {...common} />}
          {route.edit === 'colouring' && <ColouringEditor key={editorKey} {...common} />}
          {route.edit === 'pattern' && <PatternEditor key={editorKey} {...common} start={route.pattern} />}
        </Suspense>
      </div>
    );
  }

  const section = route.section;
  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white pb-16" data-testid="creative-page">
      <header className="flex flex-wrap items-center gap-3 px-4 pt-4 sm:px-6">
        <button onClick={() => (section === 'home' ? onBack() : go({ section: 'home' }))} className="flex h-11 items-center gap-1 rounded-2xl bg-white px-3 font-bold text-violet-700 shadow-sm" data-testid="creative-back">
          <ArrowLeft size={18} />{section === 'home' ? ct(L, 'back') : ct(L, 'home')}
        </button>
        <h1 className="flex items-center gap-2 text-2xl font-black text-violet-900 sm:text-3xl"><PaletteIcon className="h-9 w-9" />{section === 'home' ? ct(L, 'title') : ct(L, SECTION_KEYS[section])}</h1>
        <div className="ml-auto"><LanguageSwitch lang={L} onChange={(l) => { setLang(l); kidPrefs.setLanguage(l); onStudentChanged?.(); }} id="creative-lang" /></div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        {section === 'home' && <Home L={L} firstName={firstName} band={band} student={student} go={go} />}
        {(PROJECT_KINDS as string[]).includes(section) && <KindSection L={L} kind={section as ProjectKind} go={go} />}
        {section === 'projects' && <Projects L={L} student={student} go={go} />}
        {section === 'gallery' && <Projects L={L} student={student} go={go} gallery />}
        {section === 'challenges' && <Challenges L={L} go={go} onStars={(n, total) => { offlineStorage.updateCurrentStudent({ stars: total ?? (student.stars || 0) + n }); window.dispatchEvent(new CustomEvent(STUDENT_UPDATED_EVENT)); onStudentChanged?.(); }} />}
        {section === 'achievements' && <Achievements L={L} />}
      </main>
    </div>
  );
};

const Home: React.FC<{ L: UiLang; firstName: string; band: ReturnType<typeof bandOf>; student: Student; go: (r: Route) => void }> = ({ L, firstName, band, student, go }) => {
  const [recent, setRecent] = useState<ProjectSummary[] | null>(null);
  const [today, setToday] = useState<BuiltInChallenge | null>(null);
  useEffect(() => {
    creativeApi.list({ limit: 4 }).then((r) => setRecent(r.projects)).catch(() => setRecent([]));
    creativeApi.challenges().then((r) => setToday(r.builtIn[0])).catch(() => setToday(null));
  }, []);
  const unsaved = localDrafts.list(student.id).filter((d) => !d.projectId).slice(0, 2);
  const tiles: Exclude<Section, 'home'>[] = ['drawing', 'painting', 'story', 'poem', 'poster', 'colouring', 'pattern', 'challenges', 'projects', 'gallery', 'achievements'];
  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl bg-gradient-to-r from-violet-600 to-fuchsia-500 p-5 text-white shadow-lg">
        <p className="text-xl font-black sm:text-2xl">{ct(L, 'hello', { name: firstName })}</p>
        <p className="mt-1 flex items-center gap-1 text-sm opacity-90"><Lock size={14} />{ct(L, 'privateNote')}</p>
      </section>
      {unsaved.length > 0 && (
        <section className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-3">
          {unsaved.map((d) => (
            <button key={d.key} onClick={() => go({ edit: d.kind, id: null })} className="mr-2 rounded-xl bg-white px-3 py-2 font-bold text-amber-900 shadow-sm">↺ {KIND_INFO[d.kind].emoji} {d.title || ct(L, 'untitled')} · {ct(L, 'continueProject')}</button>
          ))}
        </section>
      )}
      <section aria-label={ct(L, 'title')} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {tiles.map((s) => (
          <button key={s} onClick={() => go({ section: s })} className={`card-3d flex min-h-[7.5rem] flex-col items-start justify-between rounded-3xl bg-gradient-to-br ${SECTION_STYLE[s]} p-4 text-left text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-violet-300`} data-testid={`creative-section-${s}`}>
            <span className="text-4xl" aria-hidden>{SECTION_EMOJI[s]}</span>
            <span className="text-lg font-black leading-tight">{ct(L, SECTION_KEYS[s])}</span>
          </button>
        ))}
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        {today && (
          <section className="rounded-3xl border-2 border-orange-200 bg-orange-50 p-4" data-testid="challenge-of-day">
            <h2 className="mb-1 flex items-center gap-2 font-black text-orange-900"><Trophy size={18} />{ct(L, 'challengeOfDay')}</h2>
            <p className="text-lg font-bold">{KIND_INFO[today.kind].emoji} {tx(today.title, L)}</p>
            <p className="text-sm text-slate-600">{tx(today.description, L)}</p>
            <button onClick={() => go({ edit: today.kind, id: null, pattern: today.kind === 'pattern' ? 'mandala' : undefined })} className="btn-3d mt-3 rounded-2xl bg-orange-500 px-4 py-2 font-bold text-white">{ct(L, 'makeIt')}</button>
          </section>
        )}
        <section className="rounded-3xl border-2 border-violet-100 bg-white p-4">
          <h2 className="mb-2 font-black text-violet-900">💡 {ct(L, 'recommended')}</h2>
          <ul className="space-y-2 text-sm">
            <li><button onClick={() => go({ edit: 'story', id: null })} className="text-left hover:underline">📖 {tx(STORY_PROMPTS[band][0], L)}</button></li>
            <li><button onClick={() => go({ edit: 'poem', id: null })} className="text-left hover:underline">📝 {tx(POEM_PROMPTS[band][0], L)}</button></li>
          </ul>
        </section>
      </div>
      <section>
        <div className="mb-2 flex items-center justify-between"><h2 className="font-black text-violet-900">{ct(L, 'recentProjects')}</h2><button onClick={() => go({ section: 'projects' })} className="text-sm font-bold text-violet-700 hover:underline">{ct(L, 's_projects')} →</button></div>
        {recent === null ? <p className="text-slate-500">{ct(L, 'loading')}</p> : recent.length === 0 ? <p className="rounded-2xl bg-slate-50 p-4 text-slate-500">{ct(L, 'empty')}</p> : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {recent.map((p) => (
              <button key={p.id} onClick={() => go({ edit: p.kind, id: p.id })} className="card-3d overflow-hidden rounded-2xl border-2 border-slate-100 bg-white text-left">
                <Thumb p={p} /><div className="truncate p-2 text-sm font-bold">{KIND_INFO[p.kind].emoji} {p.title || ct(L, 'untitled')}</div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const KindSection: React.FC<{ L: UiLang; kind: ProjectKind; go: (r: Route) => void }> = ({ L, kind, go }) => {
  const [mine, setMine] = useState<ProjectSummary[] | null>(null);
  useEffect(() => { creativeApi.list({ kind, limit: 12 }).then((r) => setMine(r.projects)).catch(() => setMine([])); }, [kind]);
  return (
    <div className="flex flex-col gap-5">
      {kind === 'pattern' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PATTERN_KINDS.map((k) => (
            <button key={k.id} onClick={() => go({ edit: 'pattern', id: null, pattern: k.id })} className="card-3d rounded-3xl bg-gradient-to-br from-indigo-400 to-violet-500 p-4 text-left text-white shadow-md" data-testid={`pattern-start-${k.id}`}>
              <div className="text-lg font-black">{tx(k.name, L)}</div><div className="text-sm opacity-90">{tx(k.about, L)}</div>
            </button>
          ))}
        </div>
      ) : (
        <button onClick={() => go({ edit: kind, id: null })} className={`btn-3d flex w-fit items-center gap-2 rounded-3xl bg-gradient-to-r ${SECTION_STYLE[kind]} px-6 py-4 text-xl font-black text-white shadow-md`} data-testid="start-new">
          <span aria-hidden>{KIND_INFO[kind].emoji}</span>{ct(L, 'startCreating')}
        </button>
      )}
      {kind === 'painting' && <p className="text-sm text-slate-600">{ct(L, 'mixNote')}</p>}
      <section>
        <h2 className="mb-2 font-black text-violet-900">{ct(L, 's_projects')} · {tx(KIND_INFO[kind].name, L)}</h2>
        {mine === null ? <p className="text-slate-500">{ct(L, 'loading')}</p> : mine.length === 0 ? <p className="rounded-2xl bg-slate-50 p-4 text-slate-500">{ct(L, 'empty')}</p> : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {mine.map((p) => (
              <button key={p.id} onClick={() => go({ edit: p.kind, id: p.id })} className="card-3d overflow-hidden rounded-2xl border-2 border-slate-100 bg-white text-left">
                <Thumb p={p} /><div className="truncate p-2 text-sm font-bold">{p.title || ct(L, 'untitled')}</div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const Projects: React.FC<{ L: UiLang; student: Student; go: (r: Route) => void; gallery?: boolean }> = ({ L, go, gallery }) => {
  const [items, setItems] = useState<ProjectSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [kind, setKind] = useState('');
  const [status, setStatus] = useState(gallery ? 'finished' : '');
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sharedOnly, setSharedOnly] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const filters = useMemo(() => ({ kind, status, q, from, to, shared: sharedOnly }), [kind, status, q, from, to, sharedOnly]);
  const load = useCallback(async (offset = 0) => {
    setLoading(true); setError('');
    try {
      const r = await creativeApi.list({ ...filters, offset, limit: 24 });
      setItems((cur) => (offset ? [...cur, ...r.projects] : r.projects)); setTotal(r.total); setMore(r.more);
    } catch (e: any) { setError(e?.message || ct(L, 'loadFailed')); } finally { setLoading(false); }
  }, [filters, L]);
  useEffect(() => { const t = setTimeout(() => load(0), q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);

  const act = async (fn: () => Promise<unknown>) => { try { await fn(); await load(0); } catch (e: any) { window.alert(e?.message || ct(L, 'saveFailed')); } };
  const rename = (p: ProjectSummary) => { const t = window.prompt(ct(L, 'rename'), p.title); if (t && t.trim()) act(() => creativeApi.patch(p.id, { title: t })); };
  const remove = (p: ProjectSummary) => { if (window.confirm(ct(L, 'deleteConfirm', { title: p.title || ct(L, 'untitled') }))) act(() => creativeApi.remove(p.id)); };

  return (
    <div className="flex flex-col gap-4" data-testid={gallery ? 'gallery' : 'projects'}>
      <p className="flex items-center gap-1 text-sm text-slate-600"><Lock size={14} />{ct(L, 'privateNote')}</p>
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm">
        <label className="flex h-11 min-w-[12rem] flex-1 items-center gap-2 rounded-xl border-2 border-slate-200 px-2"><Search size={16} className="text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ct(L, 'search')} className="w-full outline-none" aria-label={ct(L, 'search')} data-testid="project-search" />
        </label>
        <select value={kind} onChange={(e) => setKind(e.target.value)} className="h-11 rounded-xl border-2 border-slate-200 bg-white px-2" aria-label={ct(L, 'category')} data-testid="filter-kind">
          <option value="">{ct(L, 'all')}</option>{PROJECT_KINDS.map((k) => <option key={k} value={k}>{KIND_INFO[k].emoji} {tx(KIND_INFO[k].name, L)}</option>)}
        </select>
        {!gallery && <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-xl border-2 border-slate-200 bg-white px-2" aria-label="Status">
          <option value="">{ct(L, 'all')}</option><option value="draft">{ct(L, 'drafts')}</option><option value="finished">{ct(L, 'finished')}</option>
        </select>}
        <label className="flex items-center gap-1 text-sm">{ct(L, 'from')}<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-11 rounded-xl border-2 border-slate-200 px-1" /></label>
        <label className="flex items-center gap-1 text-sm">{ct(L, 'to')}<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-11 rounded-xl border-2 border-slate-200 px-1" /></label>
        <label className="flex items-center gap-1 text-sm font-semibold"><input type="checkbox" checked={sharedOnly} onChange={(e) => setSharedOnly(e.target.checked)} className="h-5 w-5" />{ct(L, 'shared')}</label>
        <div className="flex gap-1">
          <button onClick={() => setView('grid')} aria-pressed={view === 'grid'} className={`rounded-xl p-2 ${view === 'grid' ? 'bg-violet-600 text-white' : 'bg-slate-100'}`} aria-label={ct(L, 'grid')}><Grid2x2 size={18} /></button>
          <button onClick={() => setView('list')} aria-pressed={view === 'list'} className={`rounded-xl p-2 ${view === 'list' ? 'bg-violet-600 text-white' : 'bg-slate-100'}`} aria-label={ct(L, 'list')}><List size={18} /></button>
        </div>
      </div>
      {error && <div className="rounded-2xl bg-rose-50 p-3 text-rose-700" role="alert">{error} <button onClick={() => load(0)} className="ml-2 font-bold underline">{ct(L, 'retry')}</button></div>}
      {!loading && !error && items.length === 0 && <p className="rounded-2xl bg-slate-50 p-6 text-center text-slate-500">{ct(L, 'empty')}</p>}
      <div className={view === 'grid' ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4' : 'flex flex-col gap-2'} data-testid="project-list">
        {items.map((p) => (
          <article key={p.id} className={`overflow-hidden rounded-2xl border-2 border-slate-100 bg-white shadow-sm ${view === 'list' ? 'flex items-center gap-3 p-2' : ''}`} data-testid="project-card">
            <button onClick={() => go({ edit: p.kind, id: p.id })} className={view === 'list' ? 'w-24 shrink-0 overflow-hidden rounded-xl' : 'block w-full'} aria-label={`${ct(L, 'open')}: ${p.title || ct(L, 'untitled')}`}><Thumb p={p} /></button>
            <div className={view === 'list' ? 'flex flex-1 flex-wrap items-center gap-2' : 'p-2'}>
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">{KIND_INFO[p.kind].emoji} {p.title || ct(L, 'untitled')}</div>
                <div className="text-xs text-slate-500">{when(p.updatedAt, L)} · {p.status === 'finished' ? `✅ ${ct(L, 'finished')}` : `✏️ ${ct(L, 'drafts')}`}{p.sharedWithTeacher ? ` · 👩‍🏫 ${ct(L, 'shared')}` : ''}</div>
              </div>
              {!gallery && (
                <div className="mt-1 flex gap-1">
                  <button onClick={() => rename(p)} className="rounded-lg bg-slate-100 p-2" title={ct(L, 'rename')} aria-label={ct(L, 'rename')}><Pencil size={15} /></button>
                  <button onClick={() => act(() => creativeApi.duplicate(p.id))} className="rounded-lg bg-slate-100 p-2" title={ct(L, 'duplicate')} aria-label={ct(L, 'duplicate')} data-testid="duplicate"><Copy size={15} /></button>
                  <button onClick={() => act(() => creativeApi.patch(p.id, { sharedWithTeacher: !p.sharedWithTeacher }))} className={`rounded-lg p-2 ${p.sharedWithTeacher ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100'}`} title={p.sharedWithTeacher ? ct(L, 'stopSharing') : ct(L, 'share')} aria-label={p.sharedWithTeacher ? ct(L, 'stopSharing') : ct(L, 'share')} aria-pressed={p.sharedWithTeacher} data-testid="share"><Share2 size={15} /></button>
                  <button onClick={() => remove(p)} className="rounded-lg bg-rose-50 p-2 text-rose-600" title={ct(L, 'delete')} aria-label={ct(L, 'delete')} data-testid="delete"><Trash2 size={15} /></button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
      {loading && <p className="text-center text-slate-500">{ct(L, 'loading')}</p>}
      {more && !loading && <button onClick={() => load(items.length)} className="mx-auto rounded-2xl bg-violet-100 px-5 py-2 font-bold text-violet-800">{ct(L, 'loadMore')} ({items.length}/{total})</button>}
    </div>
  );
};

const Challenges: React.FC<{ L: UiLang; go: (r: Route) => void; onStars: (n: number, total: number | null) => void }> = ({ L, go, onStars }) => {
  const [data, setData] = useState<{ builtIn: BuiltInChallenge[]; classChallenges: ClassChallenge[]; submissions: MySubmission[]; today: string } | null>(null);
  const [error, setError] = useState('');
  const [picking, setPicking] = useState<ClassChallenge | null>(null);
  const [choices, setChoices] = useState<ProjectSummary[]>([]);
  const [msg, setMsg] = useState('');
  const load = () => creativeApi.challenges().then(setData).catch((e) => setError(e?.message || ct(L, 'loadFailed')));
  useEffect(() => { load(); }, []);
  const openPicker = async (c: ClassChallenge) => {
    setPicking(c); setMsg('');
    try { setChoices((await creativeApi.list({ kind: c.kind, limit: 48 })).projects); } catch { setChoices([]); }
  };
  const submit = async (pid: string) => {
    if (!picking) return;
    try {
      const r = await creativeApi.submit(picking.id, pid);
      if (r.stars) onStars(r.stars, r.totalStars);
      setMsg(`${ct(L, 'submitted')} ✓${r.late ? ` (${ct(L, 'late')})` : ''}${r.stars ? ` · ${ct(L, 'starsAdded', { n: r.stars })}` : ''}`);
      setPicking(null); load();
    } catch (e: any) { setMsg(e?.message || ct(L, 'saveFailed')); }
  };
  if (error) return <div className="rounded-2xl bg-rose-50 p-4 text-rose-700">{error} <button onClick={load} className="font-bold underline">{ct(L, 'retry')}</button></div>;
  if (!data) return <p className="text-slate-500">{ct(L, 'loading')}</p>;
  const subFor = (id: string) => data.submissions.find((s) => s.challengeId === id);
  return (
    <div className="flex flex-col gap-6" data-testid="challenges">
      {msg && <div className="rounded-2xl bg-emerald-50 p-3 font-bold text-emerald-800" role="status">{msg}</div>}
      <section>
        <h2 className="mb-2 flex items-center gap-2 text-xl font-black text-violet-900"><Users size={20} />{ct(L, 'classChallenges')}</h2>
        {data.classChallenges.length === 0 ? <p className="rounded-2xl bg-slate-50 p-4 text-slate-500">—</p> : (
          <div className="grid gap-3 md:grid-cols-2">
            {data.classChallenges.map((c) => {
              const s = subFor(c.id);
              return (
                <article key={c.id} className="rounded-3xl border-2 border-violet-100 bg-white p-4 shadow-sm" data-testid="class-challenge">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-black">{KIND_INFO[c.kind].emoji} {c.title}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${c.status === 'closed' ? 'bg-slate-200' : data.today > c.deadline ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}`}>{ct(L, 'deadline')} {c.deadline}</span>
                  </div>
                  {c.description && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{c.description}</p>}
                  {c.teacherName && <p className="mt-1 text-xs text-slate-500">— {c.teacherName}</p>}
                  {s && (
                    <div className="mt-2 rounded-xl bg-violet-50 p-2 text-sm">
                      ✅ {ct(L, 'submitted')}: <b>{s.projectTitle || ct(L, 'untitled')}</b> · {when(s.submittedAt, L)}{s.late ? ` · ⏰ ${ct(L, 'late')}` : ''}{s.reviewed ? ` · 👁️ ${ct(L, 'reviewed')}` : ''}
                      {s.feedback && <div className="mt-1 rounded-lg bg-white p-2"><b>{ct(L, 'feedback')}:</b> {s.feedback}</div>}
                    </div>
                  )}
                  {c.status !== 'closed' && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => go({ edit: c.kind, id: null, challenge: c.id })} className="rounded-2xl bg-violet-100 px-3 py-2 font-bold text-violet-800">{ct(L, 'makeIt')}</button>
                      <button onClick={() => openPicker(c)} className="flex items-center gap-1 rounded-2xl bg-violet-600 px-3 py-2 font-bold text-white" data-testid="submit-challenge"><Send size={16} />{ct(L, 'submit')}</button>
                    </div>
                  )}
                  {picking?.id === c.id && (
                    <div className="mt-3 rounded-2xl border-2 border-violet-200 p-3" data-testid="submit-picker">
                      <p className="mb-1 text-sm font-bold">{ct(L, 'pickProject')}</p>
                      <p className="mb-2 text-xs text-slate-500">{ct(L, 'submitNote')}</p>
                      {choices.length === 0 ? <p className="text-sm text-slate-500">{ct(L, 'noneMatching')}</p> : (
                        <div className="grid grid-cols-3 gap-2">{choices.map((p) => (
                          <button key={p.id} onClick={() => submit(p.id)} className="overflow-hidden rounded-xl border-2 border-slate-100 text-left hover:border-violet-400" data-testid="submit-choice"><Thumb p={p} /><div className="truncate p-1 text-xs font-bold">{p.title || ct(L, 'untitled')}</div></button>
                        ))}</div>
                      )}
                      <button onClick={() => setPicking(null)} className="mt-2 text-sm font-bold text-slate-500 underline">{ct(L, 'back')}</button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
      <section>
        <h2 className="mb-2 flex items-center gap-2 text-xl font-black text-violet-900"><Trophy size={20} />{ct(L, 'daily')} · {ct(L, 'weekly')} · {ct(L, 'monthly')}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {data.builtIn.map((c) => (
            <article key={c.id} className="rounded-3xl bg-gradient-to-br from-orange-50 to-amber-50 p-4" data-testid={`builtin-${c.period}`}>
              <div className="text-xs font-black uppercase text-orange-700">{ct(L, c.period)} · {ct(L, 'deadline')} {c.deadline}</div>
              <h3 className="mt-1 text-lg font-black">{KIND_INFO[c.kind].emoji} {tx(c.title, L)}</h3>
              <p className="text-sm text-slate-600">{tx(c.description, L)}</p>
              <button onClick={() => go({ edit: c.kind, id: null, pattern: c.kind === 'pattern' ? 'mandala' : undefined })} className="mt-3 rounded-2xl bg-orange-500 px-3 py-2 font-bold text-white">{ct(L, 'makeIt')}</button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

const Achievements: React.FC<{ L: UiLang }> = ({ L }) => {
  const [s, setS] = useState<{ total: number; finished: number; byKind: Record<ProjectKind, number>; submissions: number; achievements: Achievement[] } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { creativeApi.summary().then(setS).catch((e) => setError(e?.message || ct(L, 'loadFailed'))); }, [L]);
  if (error) return <div className="rounded-2xl bg-rose-50 p-4 text-rose-700">{error}</div>;
  if (!s) return <p className="text-slate-500">{ct(L, 'loading')}</p>;
  return (
    <div className="flex flex-col gap-5" data-testid="achievements">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl bg-white p-4 text-center shadow-sm"><div className="text-3xl font-black text-violet-700">{s.total}</div><div className="text-sm">{ct(L, 's_projects')}</div></div>
        <div className="rounded-2xl bg-white p-4 text-center shadow-sm"><div className="text-3xl font-black text-emerald-700">{s.finished}</div><div className="text-sm">{ct(L, 'finished')}</div></div>
        <div className="rounded-2xl bg-white p-4 text-center shadow-sm"><div className="text-3xl font-black text-orange-600">{s.submissions}</div><div className="text-sm">{ct(L, 'submitted')}</div></div>
        <div className="rounded-2xl bg-white p-4 text-center shadow-sm"><div className="text-3xl font-black text-sky-700">{s.achievements.filter((a) => a.earned).length}/{s.achievements.length}</div><div className="text-sm">{ct(L, 's_achievements')}</div></div>
      </div>
      <div className="flex flex-wrap gap-2">{PROJECT_KINDS.map((k) => <span key={k} className="rounded-full bg-white px-3 py-1 text-sm font-semibold shadow-sm">{KIND_INFO[k].emoji} {tx(KIND_INFO[k].name, L)}: {s.byKind[k] || 0}</span>)}</div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.achievements.map((a) => (
          <li key={a.id} className={`flex items-center gap-3 rounded-2xl p-4 ${a.earned ? 'bg-amber-50 shadow-sm' : 'bg-slate-50 opacity-60'}`} data-testid={`ach-${a.id}`}>
            <span className={`text-4xl ${a.earned ? '' : 'grayscale'}`} aria-hidden>{a.emoji}</span>
            <span className="font-bold">{tx(a.name, L)}<span className="sr-only">{a.earned ? ' ✓' : ''}</span></span>
            {a.earned && <span className="ml-auto text-xl" aria-hidden>✓</span>}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CreativeStudioPage;
