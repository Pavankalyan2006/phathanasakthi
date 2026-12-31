// Explore the World (/geography, /geography/world, /geography/india): every
// student, Class 1-10. The class decides the lessons, words, which facts a
// panel shows and the quiz (src/data/geography/bands.ts). Map files load
// lazily; the 3D globe is its own chunk with the flat map as fallback.
import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { geoOrthographic, geoPath, geoMercator } from 'd3-geo';
import type { Student } from '../../types';
import { kidPrefs, uiLangOf } from '../../services/kidPrefs';
import { kidSpeech } from '../../services/speechSynthesis';
import { offlineStorage } from '../../services/offlineStorage';
import { STUDENT_UPDATED_EVENT } from '../../services/progressSync';
import { geographyApi, loadGeo } from '../../services/geographyApi';
import { LanguageSwitch } from '../easy/EasyBits';
import type { UiLang } from '../../data/uiStrings';
import { BAND_INFO, Lesson } from '../../data/geography/bands';
import { centroidOf, countryAt, countryName, GeoBundle, stateAt, waterAt } from '../../data/geography/geoData';
import { INDIA_STATES, stateById } from '../../data/geography/indiaStates';
import type { GeoProgress } from '../../data/geography/progress';
import { gs } from '../../data/geography/strings';
import { bandOf, classNumOf, ContinentId, GeoBand, MapKind, OceanId, tx } from '../../data/geography/types';
import { CONTINENTS, continentOfNe, OCEANS, oceanOfNe } from '../../data/geography/world';
import { continentColour, REGION_COLOURS } from './mapStyle';
import { CityCard, ComparePanel, ContinentPanel, continentSpeech, CountryPanel, countrySpeech, OceanPanel, oceanSpeech, Sources, StatePanel, stateSpeech } from './Panels';
import WorldMap2D, { FlatMapApi } from './WorldMap2D';
import IndiaMap, { IndiaLayers } from './IndiaMap';
import GeoQuiz from './GeoQuiz';
import { GlobeIcon } from './GlobeIcon';
import { AP_DISTRICTS, AP_DISTRICT_COUNT, type ApDistrict, type ApRegion } from '../../data/apDistricts';

const Globe3D = lazy(() => import('./three/Globe3D'));

type Sub = 'home' | 'world' | 'india';
const subFromPath = (): Sub => (location.pathname.startsWith('/geography/world') ? 'world' : location.pathname.startsWith('/geography/india') ? 'india' : 'home');
const MODE_KEY = 'ps_geo_mode';
function webglAvailable(): boolean {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

function useVoice(lang: UiLang) {
  const [speaking, setSpeaking] = useState(false);
  const stop = useCallback(() => { kidSpeech.stop(); setSpeaking(false); }, []);
  const toggle = useCallback((text: string) => {
    if (speaking) return stop();
    setSpeaking(true);
    void kidSpeech.speakText(text, lang as any, { onEnd: () => setSpeaking(false), onError: () => setSpeaking(false) } as any).catch(() => setSpeaking(false));
  }, [lang, speaking, stop]);
  useEffect(() => () => kidSpeech.stop(), []);
  return { speaking, toggle, stop };
}

// ---------- small pieces ----------
const Btn: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }> = ({ active, className = '', ...p }) => (
  <button type="button" {...p} aria-pressed={active} className={`rounded-xl px-2.5 py-1.5 text-xs font-black shadow-sm ring-1 transition ${active ? 'bg-violet-600 text-white ring-violet-700' : 'bg-white text-stone-700 ring-stone-200 hover:bg-stone-50'} ${className}`} />
);

const LessonCards: React.FC<{ lessons: Lesson[]; lang: UiLang; read: string[]; onRead: (id: string) => void; onListen: (text: string) => void }> = ({ lessons, lang, read, onRead, onListen }) => (
  <section aria-label={gs(lang, 'lessons')} className="grid gap-2 sm:grid-cols-2">
    {lessons.map((l) => {
      const done = read.includes(l.id);
      return (
        <article key={l.id} id={`geo-lesson-${l.id}`} className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3">
          <h3 className="text-sm font-black text-emerald-900">📘 {tx(l.title, lang)}</h3>
          <p className="mt-1 text-sm font-semibold leading-snug text-stone-700">{tx(l.body, lang)}</p>
          <p className="mt-1 text-xs font-bold text-emerald-800">👉 {gs(lang, 'tryIt')}: {tx(l.tryIt, lang)}</p>
          <div className="mt-2 flex gap-2">
            <Btn onClick={() => onListen(tx(l.title, lang) + '. ' + tx(l.body, lang))}>🔊 {gs(lang, 'listen')}</Btn>
            <Btn onClick={() => onRead(l.id)} disabled={done} className={done ? '!bg-emerald-600 !text-white' : ''}>{done ? gs(lang, 'lessonRead') : gs(lang, 'markRead')}</Btn>
          </div>
        </article>
      );
    })}
  </section>
);

const ProgressCard: React.FC<{ p: GeoProgress; lang: UiLang; total: { countries: number } }> = ({ p, lang, total }) => {
  const items: [string, number, number][] = [
    [gs(lang, 'countriesExplored'), p.countries.length, total.countries],
    [gs(lang, 'statesExplored'), p.states.length, 36],
    [gs(lang, 'continentsExplored'), p.continents.length, 7],
    [gs(lang, 'oceansExplored'), p.oceans.length, 5],
  ];
  return (
    <section id="geo-progress" aria-label={gs(lang, 'progress')} className="rounded-3xl border-2 border-sky-200 bg-white p-3">
      <h2 className="text-sm font-black text-sky-900">📈 {gs(lang, 'progress')}</h2>
      <ul className="mt-2 space-y-2">
        {items.map(([label, n, max]) => (
          <li key={label} className="text-xs font-bold text-stone-700">
            <div className="flex justify-between"><span>{label}</span><span>{n} / {max}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-sky-100"><div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-500" style={{ width: `${Math.min(100, (n / max) * 100)}%` }} /></div>
          </li>
        ))}
        <li className="flex justify-between text-xs font-bold text-stone-700"><span>{gs(lang, 'lessonsDone')}</span><span>{p.lessons.length}</span></li>
        <li className="flex justify-between text-xs font-bold text-stone-700"><span>{gs(lang, 'bestQuiz')} 🌍</span><span>{p.quiz.world.bestScore ?? gs(lang, 'notYet')}{p.quiz.world.bestScore !== null ? ' / 10' : ''}</span></li>
        <li className="flex justify-between text-xs font-bold text-stone-700"><span>{gs(lang, 'bestQuiz')} 🇮🇳</span><span>{p.quiz.india.bestScore ?? gs(lang, 'notYet')}{p.quiz.india.bestScore !== null ? ' / 10' : ''}</span></li>
      </ul>
    </section>
  );
};

/** A small spinning orthographic globe for the home card (SVG, no WebGL). */
const MiniGlobe: React.FC<{ bundle: GeoBundle | null; reduced: boolean }> = ({ bundle, reduced }) => {
  const [rot, setRot] = useState(-80);
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setRot((r) => r - 1.5), 60);
    return () => window.clearInterval(id);
  }, [reduced]);
  const proj = geoOrthographic().scale(78).translate([82, 82]).rotate([rot, -15]);
  const path = geoPath(proj);
  return (
    <svg viewBox="0 0 164 164" className="h-36 w-36 drop-shadow-xl" aria-hidden>
      <circle cx="82" cy="82" r="78" fill="#1e5aa8" />
      {bundle?.countries.map((f) => <path key={f.properties.id} d={path(f) || ''} fill={continentColour(f.properties.continent)} stroke="#fff" strokeWidth={0.3} />)}
      <circle cx="82" cy="82" r="78" fill="none" stroke="#93c5fd" strokeWidth="3" opacity="0.6" />
    </svg>
  );
};
const MiniIndia: React.FC<{ bundle: GeoBundle | null }> = ({ bundle }) => {
  if (!bundle) return <span className="text-7xl" aria-hidden>🇮🇳</span>;
  const path = geoPath(geoMercator().fitExtent([[4, 4], [140, 156]], { type: 'FeatureCollection', features: bundle.states } as any));
  return (
    <svg viewBox="0 0 144 160" className="h-36 w-auto drop-shadow-xl" aria-hidden>
      {bundle.states.map((f) => <path key={f.properties.id} d={path(f) || ''} fill={REGION_COLOURS[stateById(f.properties.id)!.region]} stroke="#fff" strokeWidth={0.5} />)}
    </svg>
  );
};

// ---------- page ----------
const GeographyPage: React.FC<{ student: Student; onBack: () => void; onStudentChanged?: () => void }> = ({ student, onBack, onStudentChanged }) => {
  const reduced = !!useReducedMotion();
  const lang = uiLangOf(student);
  const classNum = classNumOf(student.grade) || 1;
  const band: GeoBand = bandOf(classNum);
  const info = BAND_INFO[band];
  const [sub, setSub] = useState<Sub>(subFromPath);
  const [bundle, setBundle] = useState<GeoBundle | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [progress, setProgress] = useState<GeoProgress>(() => geographyApi.cached(student.id, classNum));
  const voice = useVoice(lang);

  const load = useCallback(() => { setLoadError(false); loadGeo().then(setBundle).catch(() => setLoadError(true)); }, []);
  useEffect(load, [load]);
  useEffect(() => { geographyApi.refresh(student.id, classNum).then(setProgress).catch(() => undefined); }, [student.id, classNum]);
  useEffect(() => {
    const onPop = () => setSub(subFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const go = (s: Sub) => {
    voice.stop();
    const path = s === 'home' ? '/geography' : `/geography/${s}`;
    if (location.pathname !== path) history.pushState(null, '', path);
    setSub(s);
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const explore = useCallback((kind: Parameters<typeof geographyApi.explore>[2], id: string) => {
    setProgress((p) => geographyApi.explore(student.id, p, kind, id));
  }, [student.id]);

  const finishQuiz = async (map: MapKind, score: number) => {
    try {
      const r = await geographyApi.submitQuiz(map, score);
      setProgress(r.progress);
      geographyApi.save(student.id, r.progress);
      if (r.starsAdded) {
        offlineStorage.updateCurrentStudent({ stars: r.stars });
        window.dispatchEvent(new CustomEvent(STUDENT_UPDATED_EVENT));
        onStudentChanged?.();
      }
      return { starsAdded: r.starsAdded };
    } catch {
      return null;
    }
  };

  const totalCountries = useMemo(() => (bundle ? Object.values(bundle.facts.countries).filter((c) => c.type === 'Sovereign country' || c.type === 'Country').length : 197), [bundle]);

  const header = (
    <header className="flex flex-wrap items-center gap-3">
      <button type="button" id="geo-back" onClick={() => (sub === 'home' ? onBack() : go('home'))} className="flex items-center gap-1 rounded-2xl bg-white px-3 py-2 text-sm font-black text-stone-700 shadow ring-1 ring-stone-200 hover:bg-stone-50">
        <ArrowLeft className="h-4 w-4" /> {gs(lang, 'back')}
      </button>
      <GlobeIcon className="h-10 w-10" />
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-black text-stone-900 sm:text-2xl">{sub === 'world' ? gs(lang, 'worldTitle') : sub === 'india' ? gs(lang, 'indiaTitle') : gs(lang, 'title')}</h1>
        <p className="text-xs font-bold text-stone-500">{gs(lang, 'forClass', { band: tx(info.label, lang) })}</p>
      </div>
      <LanguageSwitch lang={lang} onChange={(l) => { kidPrefs.setLanguage(l); onStudentChanged?.(); }} id="geo-lang" />
    </header>
  );

  return (
    <div id="geography-page" data-band={band} data-sub={sub} className="min-h-screen overflow-x-clip bg-gradient-to-br from-sky-50 via-white to-violet-50 px-3 pb-16 pt-4 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-4">
        {header}
        {loadError && (
          <div role="alert" className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800 ring-1 ring-rose-200">
            {gs(lang, 'loadFailed')} <button type="button" onClick={load} className="ml-2 underline">{gs(lang, 'retry')}</button>
          </div>
        )}
        {sub === 'home' && (
          <HomeView lang={lang} band={band} bundle={bundle} reduced={reduced} progress={progress} totalCountries={totalCountries} onGo={go} />
        )}
        {sub === 'world' && (bundle ? (
          <WorldExplorer bundle={bundle} lang={lang} band={band} progress={progress} explore={explore} voice={voice} reduced={reduced} onQuizDone={(s) => finishQuiz('world', s)} totalCountries={totalCountries} />
        ) : !loadError && <Loading lang={lang} />)}
        {sub === 'india' && (bundle ? (
          <IndiaExplorer bundle={bundle} lang={lang} band={band} progress={progress} explore={explore} voice={voice} onQuizDone={(s) => finishQuiz('india', s)} totalCountries={totalCountries} />
        ) : !loadError && <Loading lang={lang} />)}
      </div>
    </div>
  );
};

const Loading: React.FC<{ lang: UiLang }> = ({ lang }) => (
  <div role="status" className="flex h-72 items-center justify-center rounded-3xl bg-white/70 text-sm font-black text-sky-800">
    <span className="mr-2 inline-block animate-spin">🌍</span> {gs(lang, 'loading')}
  </div>
);

const HomeView: React.FC<{ lang: UiLang; band: GeoBand; bundle: GeoBundle | null; reduced: boolean; progress: GeoProgress; totalCountries: number; onGo: (s: Sub) => void }> = ({ lang, band, bundle, reduced, progress, totalCountries, onGo }) => {
  const info = BAND_INFO[band];
  const card = (s: 'world' | 'india') => {
    const done = s === 'world' ? progress.countries.length : progress.states.length;
    const max = s === 'world' ? totalCountries : 36;
    const quiz = progress.quiz[s].bestScore;
    return (
      <motion.article
        key={s}
        id={`geo-card-${s}`}
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex flex-col overflow-hidden rounded-3xl border-2 shadow-lg ${s === 'world' ? 'border-sky-200 bg-gradient-to-br from-sky-100 via-white to-indigo-100' : 'border-orange-200 bg-gradient-to-br from-orange-100 via-white to-emerald-100'}`}
      >
        <div className="flex items-center justify-center bg-gradient-to-b from-indigo-950 to-sky-900 py-4">{s === 'world' ? <MiniGlobe bundle={bundle} reduced={reduced} /> : <MiniIndia bundle={bundle} />}</div>
        <div className="flex flex-1 flex-col p-4">
          <h2 className="text-lg font-black text-stone-900">{gs(lang, s === 'world' ? 'worldTitle' : 'indiaTitle')}</h2>
          <p className="mt-1 text-sm font-semibold text-stone-600">{gs(lang, s === 'world' ? 'worldText' : 'indiaText')}</p>
          <ul className="mt-2 space-y-1">
            {info.lessons.filter((l) => l.map === s).map((l) => <li key={l.id} className="text-xs font-bold text-stone-700">📘 {tx(l.title, lang)}</li>)}
          </ul>
          <div className="mt-3 text-xs font-bold text-stone-600">
            <div className="flex justify-between"><span>{gs(lang, s === 'world' ? 'countriesExplored' : 'statesExplored')}</span><span>{done} / {max}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-violet-500" style={{ width: `${Math.min(100, (done / max) * 100)}%` }} /></div>
            <p className="mt-1">{gs(lang, 'bestQuiz')}: {quiz === null ? gs(lang, 'notYet') : `${quiz} / 10`}</p>
          </div>
          <button type="button" id={`geo-open-${s}`} onClick={() => onGo(s)} className="mt-3 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-black text-white shadow hover:bg-violet-700">{gs(lang, 'explore')} →</button>
        </div>
      </motion.article>
    );
  };
  return (
    <>
      <section className="rounded-3xl bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-500 p-5 text-white shadow-lg">
        <h2 className="text-2xl font-black">{gs(lang, 'title')}</h2>
        <p className="mt-1 max-w-2xl text-sm font-semibold text-white/90">{gs(lang, 'subtitle')}</p>
        <p className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-black">{tx(info.label, lang)} · {tx(info.focus, lang)}</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">{card('world')}{card('india')}</div>
      <div className="grid gap-4 md:grid-cols-3">
        <section id="geo-objectives" className="rounded-3xl border-2 border-violet-200 bg-white p-4 md:col-span-1">
          <h2 className="text-sm font-black text-violet-900">🎯 {gs(lang, 'youWillLearn')}</h2>
          <ul className="mt-2 space-y-1.5">{info.objectives.map((o, i) => <li key={i} className="text-sm font-semibold text-stone-700">✔️ {tx(o, lang)}</li>)}</ul>
        </section>
        <section id="geo-vocabulary" className="rounded-3xl border-2 border-amber-200 bg-white p-4 md:col-span-2">
          <h2 className="text-sm font-black text-amber-900">📝 {gs(lang, 'words')}</h2>
          <dl className="mt-2 grid gap-2 sm:grid-cols-2">
            {info.vocabulary.map((v, i) => (
              <div key={i} className="rounded-xl bg-amber-50 p-2">
                <dt className="text-sm font-black text-amber-900">{tx(v.word, lang)}</dt>
                <dd className="text-xs font-semibold text-stone-700">{tx(v.meaning, lang)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <ProgressCard p={progress} lang={lang} total={{ countries: totalCountries }} />
    </>
  );
};

type Sel = { kind: 'country'; id: string } | { kind: 'continent'; id: ContinentId } | { kind: 'ocean'; id: OceanId } | null;

const WorldExplorer: React.FC<{
  bundle: GeoBundle; lang: UiLang; band: GeoBand; progress: GeoProgress; reduced: boolean; totalCountries: number;
  explore: (kind: any, id: string) => void; voice: ReturnType<typeof useVoice>; onQuizDone: (score: number) => Promise<{ starsAdded: number } | null>;
}> = ({ bundle, lang, band, progress, reduced, totalCountries, explore, voice, onQuizDone }) => {
  const [mode, setMode] = useState<'3d' | '2d'>(() => {
    try { if (localStorage.getItem(MODE_KEY) === '2d') return '2d'; } catch { /* ok */ }
    return webglAvailable() ? '3d' : '2d';
  });
  const [noWebgl, setNoWebgl] = useState(false);
  const [sel, setSel] = useState<Sel>(null);
  const [focus, setFocus] = useState<{ lonLat: [number, number]; token: number } | null>(null);
  const [grid, setGrid] = useState(band !== 'c1_2');
  const [dayNight, setDayNight] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [zoomToken, setZoomToken] = useState<{ dir: 1 | -1; token: number } | null>(null);
  const [hover, setHover] = useState<{ name: string; x: number; y: number } | null>(null);
  const [query, setQuery] = useState('');
  const [compareB, setCompareB] = useState<string | null>(null);
  const [comparing, setComparing] = useState(false);
  const [notice, setNotice] = useState('');
  const flatApi = useRef<FlatMapApi | null>(null);
  const [flatFocus, setFlatFocus] = useState(0);

  const c = bundle.facts.countries;
  const nameOf = useCallback((id: string) => (c[id] ? countryName(c[id], lang) : id), [c, lang]);
  const selectedCountry = sel?.kind === 'country' ? sel.id : null;

  const selectCountry = (id: string, fly = true) => {
    const rec = c[id];
    if (!rec) return;
    setSel({ kind: 'country', id });
    setComparing(false);
    setNotice('');
    explore('country', id);
    const cont = continentOfNe(rec.continent);
    if (cont) explore('continent', cont.id);
    if (fly) {
      const f = bundle.countries.find((x) => x.properties.id === id);
      const ll: [number, number] = rec.capitalLatLng ? [rec.capitalLatLng[1], rec.capitalLatLng[0]] : f ? centroidOf(f) : [rec.latlng![1], rec.latlng![0]];
      setFocus({ lonLat: ll, token: Date.now() });
      setFlatFocus(Date.now());
    }
  };
  const selectContinent = (id: ContinentId) => {
    const k = CONTINENTS.find((x) => x.id === id)!;
    setSel({ kind: 'continent', id }); setComparing(false); setNotice('');
    explore('continent', id);
    setFocus({ lonLat: k.lonLat, token: Date.now() });
  };
  const selectOcean = (id: OceanId) => {
    const o = OCEANS.find((x) => x.id === id)!;
    setSel({ kind: 'ocean', id }); setComparing(false); setNotice('');
    explore('ocean', id);
    setFocus({ lonLat: o.lonLat, token: Date.now() });
  };
  const pickAt = (ll: [number, number]) => {
    const f = countryAt(bundle, ll);
    if (f) return selectCountry(f.properties.id, false);
    const w = waterAt(bundle, ll);
    const o = w ? oceanOfNe(w.properties.name) : null;
    if (o) return selectOcean(o.id);
    if (w) { setSel(null); setNotice('🌊 ' + w.properties.name); }
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return Object.values(c).filter((x) => bundle.countries.some((f) => f.properties.id === x.id)).filter((x) =>
      [x.name, x.official || '', countryName(x, lang), ...x.capital].some((s) => s.toLowerCase().includes(q))).slice(0, 8);
  }, [query, c, lang, bundle]);

  const speakSel = () => {
    if (!sel) return;
    voice.toggle(sel.kind === 'country' ? countrySpeech(c[sel.id], bundle, band, lang) : sel.kind === 'continent' ? continentSpeech(sel.id, lang) : oceanSpeech(sel.id, lang));
  };
  const setModeSaved = (m: '3d' | '2d') => { setMode(m); try { localStorage.setItem(MODE_KEY, m); } catch { /* ok */ } };
  const listOptions = useMemo(() => Object.values(c).filter((x) => bundle.countries.some((f) => f.properties.id === x.id)).map((x) => ({ id: x.id, name: countryName(x, lang) })).sort((a, b) => a.name.localeCompare(b.name)), [c, lang, bundle]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="min-w-0 space-y-2 lg:col-span-8" aria-label={gs(lang, 'worldTitle')}>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/80 p-2 shadow-sm ring-1 ring-stone-200">
            <div role="radiogroup" aria-label={gs(lang, 'modeLabel')} className="flex gap-1">
              <Btn id="geo-mode-3d" role="radio" aria-checked={mode === '3d'} active={mode === '3d'} disabled={noWebgl} onClick={() => setModeSaved('3d')}>🌐 {gs(lang, 'mode3d')}</Btn>
              <Btn id="geo-mode-2d" role="radio" aria-checked={mode === '2d'} active={mode === '2d'} onClick={() => setModeSaved('2d')}>🗺️ {gs(lang, 'mode2d')}</Btn>
            </div>
            <div className="relative min-w-[10rem] flex-1">
              <label htmlFor="geo-search" className="sr-only">{gs(lang, 'searchCountry')}</label>
              <input id="geo-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={'🔎 ' + gs(lang, 'searchCountry')} autoComplete="off"
                onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) { selectCountry(results[0].id); setQuery(''); } }}
                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-sm font-bold" />
              {query.trim().length >= 2 && (
                <ul id="geo-search-results" className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-auto rounded-xl bg-white p-1 shadow-lg ring-1 ring-stone-200">
                  {results.length === 0 && <li className="p-2 text-xs font-bold text-stone-500">{gs(lang, 'noMatch')}</li>}
                  {results.map((r) => (
                    <li key={r.id}>
                      <button type="button" onClick={() => { selectCountry(r.id); setQuery(''); }} className="flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm font-bold hover:bg-violet-50">
                        {r.iso2 && <img src={`/geo/flags/${r.iso2.toLowerCase()}.svg`} alt="" className="h-4 w-auto" />}
                        {countryName(r, lang)} <span className="text-xs text-stone-500">{r.capital[0]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Btn aria-label={gs(lang, 'zoomIn')} title={gs(lang, 'zoomIn')} onClick={() => (mode === '3d' ? setZoomToken({ dir: 1, token: Date.now() }) : flatApi.current?.zoomIn())}>＋</Btn>
            <Btn aria-label={gs(lang, 'zoomOut')} title={gs(lang, 'zoomOut')} onClick={() => (mode === '3d' ? setZoomToken({ dir: -1, token: Date.now() }) : flatApi.current?.zoomOut())}>－</Btn>
            <Btn id="geo-reset" onClick={() => { setResetToken(Date.now()); flatApi.current?.reset(); setSel(null); }}>⟲ {gs(lang, 'reset')}</Btn>
            <Btn active={grid} onClick={() => setGrid((g) => !g)}># {gs(lang, 'grid')}</Btn>
            {mode === '3d' && <Btn id="geo-daynight" active={dayNight} onClick={() => setDayNight((d) => !d)}>🌗 {gs(lang, 'dayNight')}</Btn>}
          </div>
          <div className="relative h-[58vh] min-h-[340px] overflow-hidden rounded-3xl bg-gradient-to-b from-indigo-950 via-slate-900 to-sky-950 shadow-inner ring-2 ring-indigo-200">
            {mode === '3d' && !noWebgl ? (
              <Suspense fallback={<div className="flex h-full items-center justify-center text-sm font-black text-sky-200">🌍 {gs(lang, 'loading')}</div>}>
                <Globe3D bundle={bundle} selectedCountry={selectedCountry} focus={focus} grid={grid} dayNight={dayNight} resetToken={resetToken} zoomToken={zoomToken} reducedMotion={reduced}
                  label={gs(lang, 'dragHint')}
                  onPick={pickAt}
                  onHover={(ll, pt) => { if (!ll || !pt) return setHover(null); const f = countryAt(bundle, ll); setHover(f ? { name: nameOf(f.properties.id), ...pt } : null); }}
                  onUnavailable={() => { setNoWebgl(true); setMode('2d'); }} />
              </Suspense>
            ) : (
              <WorldMap2D bundle={bundle} selected={selectedCountry} grid={grid} focusToken={flatFocus} label={gs(lang, 'mapHint')} nameOf={nameOf} apiRef={flatApi}
                onPick={(id, ll) => (id ? selectCountry(id, false) : ll && pickAt(ll))} />
            )}
            {hover && mode === '3d' && <div role="tooltip" className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-stone-900/90 px-2 py-1 text-xs font-bold text-white" style={{ left: hover.x, top: hover.y - 8 }}>{hover.name}</div>}
            <p className="pointer-events-none absolute bottom-2 left-2 right-2 text-center text-[11px] font-bold text-white/80">{mode === '3d' ? gs(lang, 'dragHint') : gs(lang, 'mapHint')}</p>
            {notice && <p role="status" className="absolute left-2 top-2 rounded-xl bg-white/90 px-3 py-1 text-sm font-black text-sky-900">{notice}</p>}
          </div>
          {noWebgl && <p className="text-xs font-bold text-amber-700">{gs(lang, 'webglOff')}</p>}
          <div className="flex flex-wrap gap-1.5" aria-label={gs(lang, 'continents')}>
            <span className="self-center text-xs font-black text-stone-500">{gs(lang, 'continents')}:</span>
            {CONTINENTS.map((k) => <Btn key={k.id} id={`geo-continent-${k.id}`} active={sel?.kind === 'continent' && sel.id === k.id} onClick={() => selectContinent(k.id)}>{tx(k.name, lang)}</Btn>)}
          </div>
          <div className="flex flex-wrap gap-1.5" aria-label={gs(lang, 'oceans')}>
            <span className="self-center text-xs font-black text-stone-500">{gs(lang, 'oceans')}:</span>
            {OCEANS.map((o) => <Btn key={o.id} id={`geo-ocean-${o.id}`} active={sel?.kind === 'ocean' && sel.id === o.id} onClick={() => selectOcean(o.id)}>🌊 {tx(o.name, lang)}</Btn>)}
          </div>
          <label className="block text-xs font-bold text-stone-600">
            {gs(lang, 'countryList')}
            <select id="geo-country-list" value={selectedCountry || ''} onChange={(e) => e.target.value && selectCountry(e.target.value)} className="mt-1 w-full min-w-0 max-w-full rounded-xl border border-stone-200 bg-white p-2 text-sm font-bold">
              <option value="">—</option>
              {listOptions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
        </section>
        <aside className="min-w-0 space-y-3 lg:col-span-4" aria-live="polite">
          {!sel && <p className="rounded-3xl border-2 border-dashed border-violet-200 bg-white/70 p-4 text-sm font-bold text-violet-800">👆 {gs(lang, 'selectHint')}</p>}
          {sel?.kind === 'country' && c[sel.id] && <CountryPanel c={c[sel.id]} bundle={bundle} band={band} lang={lang} speaking={voice.speaking} onListen={speakSel} onClose={() => setSel(null)} onPickCountry={(id) => selectCountry(id)} onCompare={() => setComparing(true)} />}
          {sel?.kind === 'continent' && <ContinentPanel id={sel.id} bundle={bundle} lang={lang} speaking={voice.speaking} onListen={speakSel} onClose={() => setSel(null)} />}
          {sel?.kind === 'ocean' && <OceanPanel id={sel.id} lang={lang} speaking={voice.speaking} onListen={speakSel} onClose={() => setSel(null)} />}
          {comparing && sel?.kind === 'country' && <ComparePanel kind="country" a={sel.id} b={compareB} bundle={bundle} lang={lang} numbers={BAND_INFO[band].countryFields.includes('population')} onChangeB={setCompareB} onClose={() => setComparing(false)} />}
          <ProgressCard p={progress} lang={lang} total={{ countries: totalCountries }} />
          <Sources bundle={bundle} lang={lang} />
        </aside>
      </div>
      <LessonCards lessons={BAND_INFO[band].lessons.filter((l) => l.map === 'world')} lang={lang} read={progress.lessons} onRead={(id) => explore('lesson', id)} onListen={voice.toggle} />
      <GeoQuiz map="world" band={band} lang={lang} bundle={bundle} onFinish={onQuizDone} />
    </div>
  );
};

const IndiaExplorer: React.FC<{
  bundle: GeoBundle; lang: UiLang; band: GeoBand; progress: GeoProgress; totalCountries: number;
  explore: (kind: any, id: string) => void; voice: ReturnType<typeof useVoice>; onQuizDone: (score: number) => Promise<{ starsAdded: number } | null>;
}> = ({ bundle, lang, band, progress, totalCountries, explore, voice, onQuizDone }) => {
  const older = band === 'c7_8' || band === 'c9_10';
  const physical = band !== 'c1_2' && band !== 'c3_4';
  const [sel, setSel] = useState<string | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [layers, setLayers] = useState<IndiaLayers>({ rivers: physical, mountains: physical, cities: true, neighbours: true, density: false });
  const [query, setQuery] = useState('');
  const [focusToken, setFocusToken] = useState(0);
  const [comparing, setComparing] = useState(false);
  const [compareB, setCompareB] = useState<string | null>(null);
  const api = useRef<FlatMapApi | null>(null);
  const nameOf = useCallback((id: string) => tx(stateById(id)?.name, lang) || id, [lang]);

  const selectState = (id: string, zoom = false) => {
    setSel(id); setComparing(false);
    explore('state', id);
    if (zoom) setFocusToken(Date.now());
  };
  const pickCity = (name: string) => {
    setCity(name);
    const c = bundle.cities.find((x) => x.country === 'IND' && x.name === name);
    if (c?.state) selectState(c.state);
  };
  const cityRec = city ? bundle.cities.find((x) => x.country === 'IND' && x.name === city) : null;
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const st = INDIA_STATES.filter((s) => [s.name.English, tx(s.name, lang), s.capital.English, tx(s.capital, lang)].some((x) => x.toLowerCase().includes(q))).map((s) => ({ kind: 'state' as const, id: s.id, label: tx(s.name, lang) }));
    const ct = bundle.cities.filter((c) => c.country === 'IND' && c.name.toLowerCase().includes(q)).map((c) => ({ kind: 'city' as const, id: c.name, label: `${c.name} · ${c.state ? nameOf(c.state) : ''}` }));
    return [...st, ...ct].slice(0, 8);
  }, [query, lang, bundle, nameOf]);
  const s = sel ? stateById(sel) : null;
  const toggle = (k: keyof IndiaLayers) => setLayers((l) => ({ ...l, [k]: !l[k] }));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="min-w-0 space-y-2 lg:col-span-7" aria-label={gs(lang, 'indiaTitle')}>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/80 p-2 shadow-sm ring-1 ring-stone-200">
            <div className="relative min-w-[10rem] flex-1">
              <label htmlFor="geo-india-search" className="sr-only">{gs(lang, 'searchState')}</label>
              <input id="geo-india-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={'🔎 ' + gs(lang, 'searchState')} autoComplete="off"
                onKeyDown={(e) => { const r = results[0]; if (e.key === 'Enter' && r) { r.kind === 'state' ? selectState(r.id, true) : pickCity(r.id); setQuery(''); } }}
                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-sm font-bold" />
              {query.trim().length >= 2 && (
                <ul id="geo-india-results" className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-auto rounded-xl bg-white p-1 shadow-lg ring-1 ring-stone-200">
                  {results.length === 0 && <li className="p-2 text-xs font-bold text-stone-500">{gs(lang, 'noMatch')}</li>}
                  {results.map((r) => (
                    <li key={r.kind + r.id}>
                      <button type="button" onClick={() => { r.kind === 'state' ? selectState(r.id, true) : pickCity(r.id); setQuery(''); }} className="w-full rounded-lg p-2 text-left text-sm font-bold hover:bg-violet-50">{r.kind === 'state' ? '🗺️' : '📍'} {r.label}</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Btn aria-label={gs(lang, 'zoomIn')} onClick={() => api.current?.zoomIn()}>＋</Btn>
            <Btn aria-label={gs(lang, 'zoomOut')} onClick={() => api.current?.zoomOut()}>－</Btn>
            <Btn id="geo-india-reset" onClick={() => { api.current?.reset(); setSel(null); setCity(null); }}>⟲ {gs(lang, 'reset')}</Btn>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={gs(lang, 'layers')}>
            <span className="text-xs font-black text-stone-500">{gs(lang, 'layers')}:</span>
            <Btn id="geo-layer-rivers" active={layers.rivers} onClick={() => toggle('rivers')}>〰️ {gs(lang, 'rivers')}</Btn>
            <Btn id="geo-layer-mountains" active={layers.mountains} onClick={() => toggle('mountains')}>⛰️ {gs(lang, 'mountains')}</Btn>
            <Btn id="geo-layer-cities" active={layers.cities} onClick={() => toggle('cities')}>⭐ {gs(lang, 'cities')}</Btn>
            <Btn id="geo-layer-neighbours" active={layers.neighbours} onClick={() => toggle('neighbours')}>🌏 {gs(lang, 'neighboursLayer')}</Btn>
            {older && <Btn id="geo-layer-density" active={layers.density} onClick={() => toggle('density')}>🎨 {gs(lang, 'densityLayer')}</Btn>}
          </div>
          <div className="relative h-[70vh] min-h-[420px] overflow-hidden rounded-3xl bg-sky-200 shadow-inner ring-2 ring-orange-200">
            <IndiaMap bundle={bundle} selected={sel} highlightCity={city} layers={layers} focusToken={focusToken} label={gs(lang, 'indiaHint')} nameOf={nameOf} onPickState={(id) => selectState(id)} onPickCity={pickCity} apiRef={api} />
            <p className="pointer-events-none absolute bottom-2 right-2 max-w-xs rounded-xl bg-white/80 px-2 py-1 text-right text-[11px] font-bold text-stone-700">{gs(lang, 'indiaHint')}</p>
          </div>
          <label className="block text-xs font-bold text-stone-600">
            {gs(lang, 'stateList')}
            <select id="geo-state-list" value={sel || ''} onChange={(e) => e.target.value && selectState(e.target.value, true)} className="mt-1 w-full min-w-0 max-w-full rounded-xl border border-stone-200 bg-white p-2 text-sm font-bold">
              <option value="">—</option>
              <optgroup label={gs(lang, 'kindState')}>{INDIA_STATES.filter((x) => x.kind === 'state').map((x) => <option key={x.id} value={x.id}>{tx(x.name, lang)}</option>)}</optgroup>
              <optgroup label={gs(lang, 'kindUt')}>{INDIA_STATES.filter((x) => x.kind === 'ut').map((x) => <option key={x.id} value={x.id}>{tx(x.name, lang)}</option>)}</optgroup>
            </select>
          </label>
        </section>
        <aside className="min-w-0 space-y-3 lg:col-span-5" aria-live="polite">
          {cityRec && <CityCard c={cityRec} lang={lang} onClose={() => setCity(null)} />}
          {!s && <p className="rounded-3xl border-2 border-dashed border-orange-200 bg-white/70 p-4 text-sm font-bold text-orange-800">👆 {gs(lang, 'selectStateHint')}</p>}
          {s && <StatePanel s={s} bundle={bundle} band={band} lang={lang} speaking={voice.speaking} onListen={() => voice.toggle(stateSpeech(s, bundle, band, lang))} onClose={() => setSel(null)} onPickState={(id) => selectState(id, true)} onPickCity={pickCity} onCompare={() => setComparing(true)} />}
          {comparing && s && <ComparePanel kind="state" a={s.id} b={compareB} bundle={bundle} lang={lang} numbers={BAND_INFO[band].stateFields.includes('population')} onChangeB={setCompareB} onClose={() => setComparing(false)} />}
          <ProgressCard p={progress} lang={lang} total={{ countries: totalCountries }} />
          <Sources bundle={bundle} lang={lang} />
        </aside>
      </div>
      <ApDistrictsExplorer lang={lang} />
      <LessonCards lessons={BAND_INFO[band].lessons.filter((l) => l.map === 'india')} lang={lang} read={progress.lessons} onRead={(id) => explore('lesson', id)} onListen={voice.toggle} />
      <GeoQuiz map="india" band={band} lang={lang} bundle={bundle} onFinish={onQuizDone} />
    </div>
  );
};

const REGION_TABS: Array<{ id: 'all' | ApRegion; label: string; te: string }> = [
  { id: 'all', label: `All (${AP_DISTRICT_COUNT})`, te: `అన్నీ (${AP_DISTRICT_COUNT})` },
  { id: 'Uttarandhra', label: 'Uttarandhra (6)', te: 'ఉత్తరాంధ్ర (6)' },
  { id: 'Coastal Andhra', label: 'Coastal Andhra (12)', te: 'కోస్తా ఆంధ్ర (12)' },
  { id: 'Rayalaseema', label: 'Rayalaseema (8)', te: 'రాయలసీమ (8)' },
];

const ApDistrictsExplorer: React.FC<{ lang: UiLang }> = ({ lang }) => {
  const [region, setRegion] = useState<'all' | ApRegion>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ApDistrict>(AP_DISTRICTS.find((d) => d.id === 'ntr') || AP_DISTRICTS[0]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return AP_DISTRICTS.filter((d) => {
      if (region !== 'all' && d.region !== region) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.headquarters.toLowerCase().includes(q) ||
        d.nativeName.includes(search.trim()) ||
        d.keyRivers.some((r) => r.toLowerCase().includes(q)) ||
        d.culturalHighlight.toLowerCase().includes(q)
      );
    });
  }, [region, search]);

  return (
    <section id="geo-ap-districts" aria-label="Andhra Pradesh 26 Districts Explorer" className="rounded-3xl border-2 border-emerald-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-black text-emerald-950">
            🗺️ {lang === 'Telugu' ? 'ఆంధ్రప్రదేశ్ 26 జిల్లాల అన్వేషణ' : `Andhra Pradesh — ${AP_DISTRICT_COUNT} Districts Explorer`}
          </h2>
          <p className="text-xs font-semibold text-stone-600">
            {lang === 'Telugu'
              ? 'ఉత్తరాంధ్ర, కోస్తా ఆంధ్ర, రాయలసీమ ప్రాంతాల వారీగా జిల్లా కేంద్రం, నదులు మరియు సంస్కృతిని చూడండి.'
              : 'Explore districts across Uttarandhra, Coastal Andhra & Rayalaseema — headquarters, rivers, schools & heritage.'}
          </p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'Telugu' ? 'జిల్లా, నది లేదా కేంద్రం వెతకండి...' : 'Search district, HQ or river...'}
          aria-label="Search Andhra Pradesh districts"
          className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-bold sm:w-64"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Andhra Pradesh Regions">
        {REGION_TABS.map((t) => (
          <Btn key={t.id} active={region === t.id} onClick={() => setRegion(t.id)}>
            {lang === 'Telugu' ? t.te : t.label}
          </Btn>
        ))}
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-12">
        <div className="grid max-h-64 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:col-span-7">
          {filtered.map((d) => {
            const active = selected.id === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelected(d)}
                aria-pressed={active}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  active ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-500' : 'border-stone-200 bg-white hover:border-emerald-300'
                }`}
              >
                <p className="text-xs font-black text-stone-900">
                  {lang === 'Telugu' ? d.nativeName : d.name}{' '}
                  <span className="font-semibold text-stone-500">({lang === 'Telugu' ? d.name : d.nativeName})</span>
                </p>
                <p className="text-[11px] font-semibold text-stone-600">
                  {d.region} · HQ: {d.headquarters} {d.coastal ? '🌊' : '⛰️'}
                </p>
              </button>
            );
          })}
          {filtered.length === 0 && <p className="p-3 text-xs font-bold text-stone-500">No matching district found.</p>}
        </div>

        <article className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-black text-white">{selected.region}</span>
              <h3 className="mt-1 text-base font-black text-emerald-950">
                {selected.name} · {selected.nativeName}
              </h3>
            </div>
            <span className="text-xs font-bold text-emerald-800">{selected.coastal ? '🌊 Coastal' : '⛰️ Inland'}</span>
          </div>
          <dl className="mt-3 space-y-1.5 text-xs text-stone-700">
            <div>
              <dt className="inline font-black text-stone-900">Headquarters: </dt>
              <dd className="inline font-semibold">{selected.headquarters}</dd>
            </div>
            <div>
              <dt className="inline font-black text-stone-900">Key Rivers: </dt>
              <dd className="inline font-semibold">{selected.keyRivers.join(', ')}</dd>
            </div>
            <div>
              <dt className="inline font-black text-stone-900">Heritage & Craft: </dt>
              <dd className="inline font-semibold">{selected.culturalHighlight}</dd>
            </div>
            <div>
              <dt className="inline font-black text-stone-900">School Context: </dt>
              <dd className="inline font-semibold">{selected.educationalNote}</dd>
            </div>
            <div>
              <dt className="inline font-black text-stone-900">Key Mandals: </dt>
              <dd className="inline font-semibold">{selected.sampleMandals.join(', ')}</dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
};

export default GeographyPage;
