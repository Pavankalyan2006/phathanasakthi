// 2D simulations and drawings for the Space Explorer (plain SVG, no extra chunk). Each is a
// simplified model for learning and says so; numbers come from src/data/space/activities.ts.
import React, { useEffect, useState } from 'react';
import { GRAVITY, LIGHT_TABLE, litFraction, noonSunAltitude, orbitMinutes, orbitSpeed, phaseIndex, SYNODIC_DAYS, weightOn } from '../../data/space/activities';
import { PLANETS, type PlanetLook } from '../../data/space/planets';
import { MOON_PHASES, SUN_LAYERS } from '../../data/space/quiz';
import { st } from '../../data/space/strings';
import { tx, type UiLang } from '../../data/space/types';

const Note: React.FC<{ lang: UiLang }> = ({ lang }) => <p className="mt-2 text-[11px] font-bold text-slate-400">ⓘ {st(lang, 'simNote')}</p>;
const Card: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="rounded-3xl border-2 border-indigo-900/40 bg-slate-900 p-4 text-slate-100 shadow-lg">
    <h3 className="mb-2 text-base font-black text-amber-300">{title}</h3>
    {children}
  </section>
);
const Slider: React.FC<{ label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; suffix?: string }> = ({ label, value, min, max, step = 1, onChange, suffix }) => (
  <label className="mt-2 block text-xs font-black text-slate-300">
    {label}: <span className="text-amber-300">{value}{suffix}</span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
  </label>
);

/** The Moon as seen from Earth on day `day` of the cycle (northern-hemisphere view). */
export const MoonPhaseIcon: React.FC<{ day?: number; phase?: number; size?: number; label?: string }> = ({ day, phase, size = 90, label }) => {
  const d = day ?? ((phase ?? 0) / 8) * SYNODIC_DAYS;
  const f = litFraction(d);
  const waxing = (d % SYNODIC_DAYS) < SYNODIC_DAYS / 2;
  const r = size / 2 - 3;
  const c = size / 2;
  // terminator ellipse: x-radius goes r → 0 → r as the lit fraction goes 0 → 0.5 → 1
  const rx = Math.abs(1 - 2 * f) * r;
  const litRight = waxing;
  const outer = `M ${c} ${c - r} A ${r} ${r} 0 0 ${litRight ? 1 : 0} ${c} ${c + r}`;
  const inner = `A ${rx} ${r} 0 0 ${(f > 0.5) === litRight ? 1 : 0} ${c} ${c - r}`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle cx={c} cy={c} r={r} fill="#1f2937" stroke="#475569" />
      {f > 0.01 && <path d={`${outer} ${inner} Z`} fill="#f1f5f9" />}
    </svg>
  );
};

/** A planet drawn flat (used where a 3D view would be too heavy, e.g. quiz pictures). */
export const PlanetDisc: React.FC<{ id: string; look: PlanetLook; size?: number; label?: string }> = ({ id, look, size = 110, label }) => {
  const [base, dark, light] = look.colors;
  const c = size / 2, r = size * 0.3;
  const bands = look.style === 'banded' ? 7 : look.style === 'ice' ? 3 : 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <defs>
        <radialGradient id={`pg-${id}`} cx="35%" cy="35%"><stop offset="0%" stopColor={light} /><stop offset="70%" stopColor={base} /><stop offset="100%" stopColor={dark} /></radialGradient>
        <clipPath id={`pc-${id}`}><circle cx={c} cy={c} r={r} /></clipPath>
      </defs>
      {look.rings && <ellipse cx={c} cy={c} rx={r * look.rings.outer} ry={r * 0.35} fill="none" stroke={look.rings.color} strokeWidth={r * 0.35} opacity={look.rings.opacity} />}
      <circle cx={c} cy={c} r={r} fill={`url(#pg-${id})`} />
      <g clipPath={`url(#pc-${id})`} opacity={0.35}>
        {Array.from({ length: bands }, (_, i) => <rect key={i} x={0} y={c - r + (i * 2 * r) / bands} width={size} height={r / bands} fill={i % 2 ? dark : light} />)}
        {look.style === 'earth' && <><ellipse cx={c - r * 0.3} cy={c - r * 0.1} rx={r * 0.35} ry={r * 0.5} fill="#2f855a" opacity={2} /><ellipse cx={c + r * 0.35} cy={c + r * 0.2} rx={r * 0.25} ry={r * 0.35} fill="#2f855a" opacity={2} /></>}
        {id === 'jupiter' && <ellipse cx={c + r * 0.3} cy={c + r * 0.3} rx={r * 0.2} ry={r * 0.1} fill="#c26b3c" opacity={2.5} />}
      </g>
      {look.rings && <path d={`M ${c - r * look.rings.outer} ${c} A ${r * look.rings.outer} ${r * 0.35} 0 0 0 ${c + r * look.rings.outer} ${c}`} fill="none" stroke={look.rings.color} strokeWidth={r * 0.35} opacity={look.rings.opacity} />}
    </svg>
  );
};

/** Cut-away of the Sun with tappable layers (2D; used by the quiz and as the text alternative). */
export const SunLayersDiagram: React.FC<{ lang: UiLang; selected?: string | null; onPick?: (id: string) => void; size?: number }> = ({ lang, selected, onPick, size = 260 }) => {
  const radii: Record<string, number> = { corona: 1, chromosphere: 0.74, photosphere: 0.7, convective: 0.67, radiative: 0.47, core: 0.22 };
  const colors: Record<string, string> = { corona: '#fde8b0', chromosphere: '#ff6a3c', photosphere: '#ffb300', convective: '#ff9800', radiative: '#ffcc33', core: '#fff7c2' };
  const c = size / 2, R = size / 2 - 4;
  return (
    <svg width="100%" viewBox={`0 0 ${size} ${size}`} style={{ maxWidth: size }} role="group" aria-label={st(lang, 'sunLayers')}>
      {['corona', 'chromosphere', 'photosphere', 'convective', 'radiative', 'core'].map((id) => {
        const l = SUN_LAYERS.find((x) => x.id === id)!;
        const on = selected === id;
        return (
          <circle key={id} cx={c} cy={c} r={R * radii[id]} fill={on ? '#8b5cf6' : colors[id]} opacity={id === 'corona' ? 0.45 : 1} stroke={on ? '#ede9fe' : '#00000022'} strokeWidth={on ? 3 : 1}
            tabIndex={onPick ? 0 : -1} role={onPick ? 'button' : undefined} aria-label={tx(l.name, lang)} aria-pressed={onPick ? on : undefined}
            onClick={() => onPick?.(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick?.(id); } }}
            className={onPick ? 'cursor-pointer outline-none focus-visible:stroke-white' : ''} />
        );
      })}
    </svg>
  );
};

export const SeasonsSim: React.FC<{ lang: UiLang }> = ({ lang }) => {
  const [month, setMonth] = useState(5);
  const angle = ((month - 5) / 12) * Math.PI * 2 + Math.PI / 2; // June: Earth on the left, north pole toward the Sun
  const ex = 150 + Math.cos(angle) * 110, ey = 110 + Math.sin(angle) * 55;
  const toward = Math.cos(((month - 5) / 12) * Math.PI * 2); // 1 in June, -1 in December
  const alt = noonSunAltitude(17.4, month);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return (
    <Card title={st(lang, 'actSeasons')}>
      <svg viewBox="0 0 300 220" className="w-full" role="img" aria-label={`${names[month]}: noon Sun ${alt}° at Hyderabad`}>
        <ellipse cx={150} cy={110} rx={110} ry={55} fill="none" stroke="#475569" strokeDasharray="4 4" />
        <circle cx={150} cy={110} r={18} fill="#ffb300" />
        <g transform={`translate(${ex},${ey})`}>
          <circle r={14} fill="#2b6cb0" />
          <path d="M -14 0 A 14 14 0 0 0 14 0" fill="#0f172a" opacity={0.55} transform={`rotate(${(Math.atan2(110 - ey, 150 - ex) * 180) / Math.PI - 90})`} />
          <line x1={0} y1={-22} x2={0} y2={22} stroke="#e2e8f0" strokeWidth={2} transform="rotate(-23.4)" />
        </g>
      </svg>
      <Slider label={st(lang, 'month')} value={month + 1} min={1} max={12} onChange={(v) => setMonth(v - 1)} suffix={` (${names[month]})`} />
      <p className="mt-2 text-sm font-semibold">
        {lang === 'Telugu' ? `హైదరాబాద్‌లో మధ్యాహ్న సూర్యుడి ఎత్తు సుమారు ${alt}°. ` : lang === 'Hindi' ? `हैदराबाद में दोपहर का सूर्य लगभग ${alt}° ऊँचा। ` : `Noon Sun at Hyderabad: about ${alt}° high. `}
        {toward > 0.5 ? (lang === 'Telugu' ? 'ఉత్తర అర్ధగోళం సూర్యుడి వైపు వంగింది — వేసవి.' : lang === 'Hindi' ? 'उत्तरी गोलार्ध सूर्य की ओर झुका — गर्मी।' : 'The northern half leans toward the Sun — summer.')
          : toward < -0.5 ? (lang === 'Telugu' ? 'ఉత్తర అర్ధగోళం సూర్యుడికి దూరంగా వంగింది — శీతాకాలం.' : lang === 'Hindi' ? 'उत्तरी गोलार्ध सूर्य से दूर झुका — सर्दी।' : 'The northern half leans away from the Sun — winter.')
          : (lang === 'Telugu' ? 'ఏ అర్ధగోళమూ ఎక్కువగా వంగలేదు — విషువత్తు దగ్గర.' : lang === 'Hindi' ? 'कोई गोलार्ध ज़्यादा नहीं झुका — विषुव के पास।' : 'Neither half leans much — near an equinox.')}
      </p>
      <Note lang={lang} />
    </Card>
  );
};

export const MoonPhaseSim: React.FC<{ lang: UiLang }> = ({ lang }) => {
  const [day, setDay] = useState(7);
  const a = (day / SYNODIC_DAYS) * Math.PI * 2;
  const mx = 150 - Math.cos(a) * 80, my = 100 - Math.sin(a) * 80;
  return (
    <Card title={st(lang, 'actPhases')}>
      <div className="flex flex-wrap items-center gap-4">
        <svg viewBox="0 0 300 200" className="min-w-0 flex-1" role="img" aria-label="Moon going round Earth, Sun on the left">
          <text x={6} y={18} fill="#fbbf24" fontSize={12} fontWeight={800}>☀ →</text>
          <circle cx={150} cy={100} r={80} fill="none" stroke="#475569" strokeDasharray="4 4" />
          <circle cx={150} cy={100} r={16} fill="#2b6cb0" />
          <circle cx={mx} cy={my} r={9} fill="#1f2937" />
          <path d={`M ${mx} ${my - 9} A 9 9 0 0 0 ${mx} ${my + 9} Z`} fill="#f1f5f9" />
        </svg>
        <div className="text-center"><MoonPhaseIcon day={day} size={96} label={tx(MOON_PHASES[phaseIndex(day)], lang)} /><p className="mt-1 text-sm font-black text-amber-300">{tx(MOON_PHASES[phaseIndex(day)], lang)}</p></div>
      </div>
      <Slider label={st(lang, 'day')} value={day} min={0} max={29} onChange={setDay} />
      <Note lang={lang} />
    </Card>
  );
};

export const SatelliteSim: React.FC<{ lang: UiLang; reducedMotion: boolean }> = ({ lang, reducedMotion }) => {
  const [h, setH] = useState(400);
  const [t, setT] = useState(0);
  const mins = orbitMinutes(h);
  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0; const start = performance.now();
    const go = (now: number) => { setT((now - start) / 1000); raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);
  const r = 40 + Math.min(80, Math.log10(1 + h / 100) * 32);
  const ang = (t * (90 / mins)) * Math.PI * 2 * 0.5;
  return (
    <Card title={st(lang, 'actSatellite')}>
      <svg viewBox="0 0 300 260" className="w-full" role="img" aria-label={`Orbit ${h} km: ${Math.round(mins)} minutes`}>
        <circle cx={150} cy={130} r={34} fill="#2b6cb0" />
        <circle cx={150} cy={130} r={r} fill="none" stroke="#475569" strokeDasharray="4 4" />
        <text x={150 + Math.cos(ang) * r} y={134 + Math.sin(ang) * r} textAnchor="middle" fontSize={16}>🛰️</text>
      </svg>
      <Slider label={st(lang, 'orbitHeight')} value={h} min={200} max={36000} step={100} onChange={setH} suffix=" km" />
      <p className="mt-2 text-sm font-semibold">
        ⏱ {mins < 180 ? `${Math.round(mins)} min` : `${(mins / 60).toFixed(1)} h`} · 🚀 {orbitSpeed(h).toFixed(1)} km/s
        {Math.abs(h - 35786) < 400 && <span className="ml-1 text-amber-300">— {lang === 'Telugu' ? 'భూస్థిర కక్ష్య (24 గం)' : lang === 'Hindi' ? 'भूस्थिर कक्षा (24 घं)' : 'geostationary (24 h)'}</span>}
      </p>
      <p className="text-xs text-slate-400">T = 2π√(r³/GM)</p>
      <Note lang={lang} />
    </Card>
  );
};

export const WeightSim: React.FC<{ lang: UiLang }> = ({ lang }) => {
  const [kg, setKg] = useState(30);
  const bodies = ['moon', ...PLANETS.map((p) => p.id)];
  const name = (id: string) => (id === 'moon' ? (lang === 'Telugu' ? 'చంద్రుడు' : lang === 'Hindi' ? 'चाँद' : 'Moon') : tx(PLANETS.find((p) => p.id === id)!.name, lang));
  return (
    <Card title={st(lang, 'actWeight')}>
      <Slider label={st(lang, 'yourWeight')} value={kg} min={10} max={80} onChange={setKg} />
      <ul className="mt-2 grid grid-cols-2 gap-1 text-sm font-bold sm:grid-cols-3">
        {bodies.map((b) => <li key={b} className="rounded-lg bg-slate-800 px-2 py-1">{name(b)}: <span className="text-amber-300">{weightOn(b, kg)} kg</span> <span className="text-[10px] text-slate-400">g={GRAVITY[b]}</span></li>)}
      </ul>
      <p className="mt-2 text-[11px] text-slate-400">{st(lang, 'weightNote')}</p>
    </Card>
  );
};

export const LightTimeSim: React.FC<{ lang: UiLang }> = ({ lang }) => (
  <Card title={st(lang, 'actLight')}>
    <ul className="space-y-1">
      {LIGHT_TABLE.map((row) => {
        const p = PLANETS.find((x) => x.id === row.id)!;
        return (
          <li key={row.id} className="flex items-center gap-2 text-sm font-bold">
            <span className="w-24 shrink-0">{tx(p.name, lang)}</span>
            <span className="h-3 rounded-full bg-amber-400" style={{ width: `${Math.max(2, (row.minutes / 251) * 100)}%` }} />
            <span className="shrink-0 text-amber-300">{row.minutes < 60 ? `${row.minutes} min` : `${(row.minutes / 60).toFixed(1)} h`}</span>
          </li>
        );
      })}
    </ul>
    <p className="mt-2 text-[11px] text-slate-400">c = 299,792 km/s</p>
  </Card>
);

const STAGES = [
  { e: '☁️', en: 'Nebula', te: 'నీహారిక', hi: 'नीहारिका' },
  { e: '🌟', en: 'Main-sequence star', te: 'ప్రధాన శ్రేణి నక్షత్రం', hi: 'मुख्य अनुक्रम तारा' },
  { e: '🔴', en: 'Red giant', te: 'రెడ్ జెయింట్', hi: 'लाल दानव' },
];
export const StarLifeSim: React.FC<{ lang: UiLang }> = ({ lang }) => {
  const [massive, setMassive] = useState(false);
  const end = massive
    ? [{ e: '💥', en: 'Supernova', te: 'సూపర్‌నోవా', hi: 'सुपरनोवा' }, { e: '⚫', en: 'Neutron star or black hole', te: 'న్యూట్రాన్ నక్షత్రం లేదా కృష్ణబిలం', hi: 'न्यूट्रॉन तारा या कृष्ण विवर' }]
    : [{ e: '🌫️', en: 'Planetary nebula', te: 'గ్రహ నీహారిక', hi: 'ग्रहीय नीहारिका' }, { e: '⚪', en: 'White dwarf', te: 'శ్వేత మరుగుజ్జు', hi: 'श्वेत वामन' }];
  const all = [...STAGES, ...end];
  const label = (s: typeof all[number]) => (lang === 'Telugu' ? s.te : lang === 'Hindi' ? s.hi : s.en);
  return (
    <Card title={st(lang, 'actStarLife')}>
      <div className="flex gap-2">
        <button type="button" onClick={() => setMassive(false)} aria-pressed={!massive} className={`rounded-xl px-3 py-1.5 text-xs font-black ${!massive ? 'bg-amber-400 text-slate-900' : 'bg-slate-800'}`}>{lang === 'Telugu' ? 'సూర్యుడిలాంటి' : lang === 'Hindi' ? 'सूर्य जैसा' : 'Sun-like'}</button>
        <button type="button" onClick={() => setMassive(true)} aria-pressed={massive} className={`rounded-xl px-3 py-1.5 text-xs font-black ${massive ? 'bg-amber-400 text-slate-900' : 'bg-slate-800'}`}>{lang === 'Telugu' ? 'చాలా భారీ' : lang === 'Hindi' ? 'बहुत भारी' : 'Very massive'}</button>
      </div>
      <ol className="mt-3 flex flex-wrap items-center gap-2">
        {all.map((s, i) => (
          <li key={s.en} className="flex items-center gap-2"><span className="rounded-2xl bg-slate-800 px-3 py-2 text-center text-sm font-bold"><span className="block text-2xl" aria-hidden>{s.e}</span>{label(s)}</span>{i < all.length - 1 && <span aria-hidden>→</span>}</li>
        ))}
      </ol>
      <p className="mt-2 text-[11px] text-slate-400">ⓘ {st(lang, 'model')}</p>
    </Card>
  );
};

/** Artist's drawings for deep-space lessons (galaxy types, nebula, black hole…). */
export const DeepSpaceArt: React.FC<{ kind: string; lang: UiLang }> = ({ kind, lang }) => {
  const spiral = (cx: number, cy: number, s: number, arms = 2) => (
    <g>
      <circle cx={cx} cy={cy} r={8 * s} fill="#fff3c4" />
      {Array.from({ length: arms }, (_, a) => (
        <path key={a} d={Array.from({ length: 40 }, (_, i) => { const t = i / 6, r = 4 * s + t * 9 * s, th = t + (a * 2 * Math.PI) / arms; return `${i ? 'L' : 'M'} ${cx + Math.cos(th) * r} ${cy + Math.sin(th) * r * 0.6}`; }).join(' ')} fill="none" stroke="#93c5fd" strokeWidth={3 * s} strokeLinecap="round" opacity={0.8} />
      ))}
    </g>
  );
  let body: React.ReactNode;
  if (kind === 'galaxy:types') body = (<>{spiral(55, 70, 0.8)}<ellipse cx={150} cy={70} rx={34} ry={22} fill="#fde68a" opacity={0.8} /><g fill="#c4b5fd" opacity={0.85}><circle cx={235} cy={60} r={10} /><circle cx={250} cy={78} r={7} /><circle cx={225} cy={84} r={9} /><circle cx={258} cy={55} r={5} /></g>
    <text x={55} y={130} textAnchor="middle" fill="#cbd5e1" fontSize={11} fontWeight={800}>{lang === 'Telugu' ? 'సర్పిల' : lang === 'Hindi' ? 'सर्पिल' : 'Spiral'}</text><text x={150} y={130} textAnchor="middle" fill="#cbd5e1" fontSize={11} fontWeight={800}>{lang === 'Telugu' ? 'దీర్ఘవృత్తాకార' : lang === 'Hindi' ? 'दीर्घवृत्ताकार' : 'Elliptical'}</text><text x={240} y={130} textAnchor="middle" fill="#cbd5e1" fontSize={11} fontWeight={800}>{lang === 'Telugu' ? 'అక్రమ' : lang === 'Hindi' ? 'अनियमित' : 'Irregular'}</text></>);
  else if (kind === 'galaxy:spiral') body = (<>{spiral(150, 70, 1.6, 2)}<circle cx={196} cy={80} r={3} fill="#facc15" /><text x={204} y={84} fill="#facc15" fontSize={10} fontWeight={800}>☀ {lang === 'Telugu' ? 'మనం ఇక్కడ (సుమారు)' : lang === 'Hindi' ? 'हम यहाँ (लगभग)' : 'We are about here'}</text></>);
  else if (kind === 'nebula') body = (<g>{[['#f472b6', 120, 60, 60], ['#60a5fa', 170, 80, 55], ['#a78bfa', 150, 55, 40], ['#fbbf24', 140, 75, 20]].map(([c, x, y, r], i) => <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} opacity={0.35} />)}<g fill="#fff">{[[130, 60], [165, 70], [150, 90], [118, 82]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} />)}</g></g>);
  else if (kind === 'blackhole') body = (<g><ellipse cx={150} cy={70} rx={90} ry={22} fill="none" stroke="#fb923c" strokeWidth={10} opacity={0.8} /><circle cx={150} cy={70} r={34} fill="#fb923c" opacity={0.35} /><circle cx={150} cy={70} r={26} fill="#000" /><path d="M 60 70 A 90 22 0 0 0 240 70" fill="none" stroke="#fdba74" strokeWidth={10} /></g>);
  else if (kind === 'cluster') body = (<g fill="#bfdbfe">{Array.from({ length: 60 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i) * 7; return <circle key={i} cx={150 + Math.cos(a) * r} cy={70 + Math.sin(a) * r * 0.9} r={i < 7 ? 3 : 1.5} />; })}</g>);
  else if (kind === 'supernova') body = (<g><circle cx={150} cy={70} r={45} fill="#fde68a" opacity={0.3} /><circle cx={150} cy={70} r={25} fill="#fff7ed" />{Array.from({ length: 16 }, (_, i) => <line key={i} x1={150} y1={70} x2={150 + Math.cos(i * 0.39) * 62} y2={70 + Math.sin(i * 0.39) * 62} stroke="#fb923c" strokeWidth={2} />)}</g>);
  else if (kind === 'exoplanet') body = (<g><circle cx={110} cy={70} r={36} fill="#fbbf24" /><circle cx={190} cy={78} r={14} fill="#3b82f6" /><path d="M 20 125 L 120 125 L 135 132 L 165 132 L 180 125 L 280 125" stroke="#22d3ee" strokeWidth={3} fill="none" /><text x={150} y={118} textAnchor="middle" fill="#67e8f9" fontSize={10} fontWeight={800}>{lang === 'Telugu' ? 'నక్షత్ర కాంతి కొంచెం తగ్గుతుంది' : lang === 'Hindi' ? 'तारे की रोशनी थोड़ी घटती है' : 'starlight dips a little'}</text></g>);
  else if (kind === 'expansion' || kind === 'universe') body = (<g>{[30, 55, 80].map((r, k) => <circle key={k} cx={150} cy={70} r={r} fill="none" stroke="#6366f1" opacity={0.3 + k * 0.2} />)}{Array.from({ length: 10 }, (_, i) => { const a = i * 0.63; return <g key={i}><circle cx={150 + Math.cos(a) * 55} cy={70 + Math.sin(a) * 55} r={3} fill="#e0e7ff" /><line x1={150 + Math.cos(a) * 58} y1={70 + Math.sin(a) * 58} x2={150 + Math.cos(a) * 76} y2={70 + Math.sin(a) * 76} stroke="#a5b4fc" markerEnd="url(#arr)" /></g>; })}</g>);
  else if (kind === 'stars') body = (<g fill="#fff">{[[90, 40], [120, 52], [150, 60], [180, 58], [200, 80], [230, 70], [215, 105]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} />)}<path d="M 90 40 L 120 52 L 150 60 L 180 58 L 200 80 L 230 70 L 215 105 L 200 80" fill="none" stroke="#64748b" strokeDasharray="3 3" /><circle cx={60} cy={20} r={4} fill="#fde047" /><text x={66} y={16} fill="#fde047" fontSize={10} fontWeight={800}>{lang === 'Telugu' ? 'ధ్రువ నక్షత్రం' : lang === 'Hindi' ? 'ध्रुव तारा' : 'Pole Star'}</text></g>);
  else return null;
  return (
    <figure className="rounded-2xl bg-slate-950 p-2">
      <svg viewBox="0 0 300 140" className="w-full" role="img" aria-label={kind}>
        <defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#a5b4fc" /></marker></defs>
        {body}
      </svg>
      <figcaption className="text-[11px] font-bold text-slate-400">🎨 {st(lang, 'artistic')}</figcaption>
    </figure>
  );
};
