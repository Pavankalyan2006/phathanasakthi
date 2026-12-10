// Information panels: country, continent, ocean, state/UT, city, and the
// comparison of two countries or two states. Which facts are shown depends on
// the class band (BAND_INFO.*Fields). Every number says what kind it is
// (census, estimate, rounded, measured) and where it comes from.
import React, { useMemo } from 'react';
import type { UiLang } from '../../data/uiStrings';
import { BAND_INFO, CountryField, StateField } from '../../data/geography/bands';
import { coastalWaters, countryName, density, formatNumber, GeoBundle, stateCensus } from '../../data/geography/geoData';
import { INDIA_STATES, REGION_NAMES, stateById } from '../../data/geography/indiaStates';
import { gs, GeoKey } from '../../data/geography/strings';
import { CityRecord, ContinentId, CountryRecord, Figure, GeoBand, OceanId, StateProfile, tx } from '../../data/geography/types';
import { CONTINENTS, COUNTRY_NOTES, continentOfNe, OCEANS } from '../../data/geography/world';

export const Flag: React.FC<{ iso2: string | null; name: string; className?: string }> = ({ iso2, name, className = 'h-10 w-auto' }) =>
  iso2 ? <img src={`/geo/flags/${iso2.toLowerCase()}.svg`} alt={name} className={`${className} rounded shadow ring-1 ring-black/10`} loading="lazy" /> : null;

const Row: React.FC<{ label: string; children: React.ReactNode; id?: string }> = ({ label, children, id }) => (
  <div id={id} className="rounded-xl bg-white/80 p-2.5 ring-1 ring-stone-200">
    <dt className="text-[11px] font-black uppercase tracking-wide text-stone-500">{label}</dt>
    <dd className="mt-0.5 text-sm font-bold text-stone-800 [overflow-wrap:anywhere]">{children}</dd>
  </div>
);

const Chips: React.FC<{ items: string[]; onPick?: (x: string) => void }> = ({ items, onPick }) => (
  <span className="flex flex-wrap gap-1.5">
    {items.map((x) =>
      onPick ? (
        <button key={x} type="button" onClick={() => onPick(x)} className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-bold text-violet-800 hover:bg-violet-200">{x}</button>
      ) : (
        <span key={x} className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold text-stone-700">{x}</span>
      )
    )}
  </span>
);

export function figureText(f: Figure, lang: UiLang, unit = ''): { value: string; note: string } {
  const key = `kind_${f.kind}` as GeoKey;
  return { value: formatNumber(f.value, lang) + unit, note: gs(lang, key, { year: f.year ?? '' }) };
}

const FigureRow: React.FC<{ label: string; f: Figure | null; lang: UiLang; unit?: string; id?: string }> = ({ label, f, lang, unit, id }) => {
  if (!f) return <Row label={label} id={id}>{gs(lang, 'noData')}</Row>;
  const t = figureText(f, lang, unit);
  return (
    <Row label={label} id={id}>
      {t.value}
      <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-black text-amber-800" title={f.source}>{t.note}</span>
    </Row>
  );
};

const PanelShell: React.FC<{ title: string; subtitle?: string; badge?: React.ReactNode; onClose: () => void; onListen: () => void; speaking: boolean; lang: UiLang; children: React.ReactNode; id: string; actions?: React.ReactNode }> = ({ title, subtitle, badge, onClose, onListen, speaking, lang, children, id, actions }) => (
  <article id={id} aria-labelledby={id + '-title'} className="rounded-3xl border-2 border-violet-200 bg-gradient-to-b from-violet-50 to-white p-3 shadow-sm">
    <header className="flex items-start gap-3">
      {badge}
      <div className="min-w-0 flex-1">
        <h2 id={id + '-title'} className="text-lg font-black leading-tight text-stone-900 [overflow-wrap:anywhere]">{title}</h2>
        {subtitle && <p className="text-xs font-bold text-stone-500">{subtitle}</p>}
      </div>
      <button type="button" onClick={onClose} aria-label={gs(lang, 'close')} className="rounded-full bg-white px-2.5 py-1 text-sm font-black text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50">✕</button>
    </header>
    <div className="mt-2 flex flex-wrap gap-2">
      <button type="button" id={id + '-listen'} onClick={onListen} className="rounded-full bg-violet-600 px-3 py-1.5 text-xs font-black text-white shadow hover:bg-violet-700">{speaking ? '⏹ ' + gs(lang, 'stop') : '🔊 ' + gs(lang, 'listen')}</button>
      {actions}
    </div>
    <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{children}</dl>
  </article>
);

// ---------- country ----------
export function countrySpeech(c: CountryRecord, bundle: GeoBundle, band: GeoBand, lang: UiLang): string {
  const name = countryName(c, lang);
  const cont = continentOfNe(c.continent);
  const parts = [gs(lang, 'youSelected', { name })];
  if (cont) parts.push(`${gs(lang, 'continent')}: ${tx(cont.name, lang)}.`);
  if (c.capital[0]) parts.push(`${gs(lang, 'capital')}: ${c.capital[0]}.`);
  if (BAND_INFO[band].countryFields.includes('population') && c.population) parts.push(`${gs(lang, 'population')}: ${formatNumber(c.population.value, lang)} (${gs(lang, 'kind_international_estimate', { year: c.population.year })}).`);
  return parts.join(' ');
}

export const CountryPanel: React.FC<{
  c: CountryRecord; bundle: GeoBundle; band: GeoBand; lang: UiLang; speaking: boolean;
  onListen: () => void; onClose: () => void; onPickCountry: (id: string) => void; onCompare: () => void;
}> = ({ c, bundle, band, lang, speaking, onListen, onClose, onPickCountry, onCompare }) => {
  const fields = new Set<CountryField>(BAND_INFO[band].countryFields);
  const name = countryName(c, lang);
  const cont = continentOfNe(c.continent);
  const notes = COUNTRY_NOTES[c.id];
  const neighbours = (bundle.countryNeighbours.get(c.id) || []).map((id) => bundle.facts.countries[id]).filter(Boolean);
  const feature = bundle.countries.find((f) => f.properties.id === c.id);
  const waters = useMemo(() => (feature && (fields.has('oceans')) ? coastalWaters(bundle, feature) : []), [feature, bundle]); // eslint-disable-line react-hooks/exhaustive-deps
  const area: Figure | null = c.areaKm2 ? { value: c.areaKm2, kind: 'reference', source: 'world-countries dataset (km²)' } : null;
  return (
    <PanelShell id="geo-country-panel" title={name} subtitle={name !== c.name ? c.name : c.official || undefined} lang={lang} speaking={speaking} onListen={onListen} onClose={onClose}
      badge={fields.has('flag') ? <Flag iso2={c.iso2} name={gs(lang, 'flag') + ': ' + name} className="h-12 w-auto" /> : undefined}
      actions={<button type="button" id="geo-compare-btn" onClick={onCompare} className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-violet-700 ring-1 ring-violet-300 hover:bg-violet-50">⚖️ {gs(lang, 'compare')}</button>}>
      {fields.has('continent') && <Row label={gs(lang, 'continent')}>{cont ? tx(cont.name, lang) : c.continent}</Row>}
      {fields.has('subregion') && <Row label={gs(lang, 'subregion')}>{c.subregion}</Row>}
      {fields.has('capital') && <Row label={gs(lang, 'capital')} id="geo-capital">{c.capital.length ? c.capital.join(', ') : gs(lang, 'noData')}</Row>}
      {fields.has('population') && <FigureRow label={gs(lang, 'population')} f={c.population} lang={lang} id="geo-population" />}
      {fields.has('area') && <FigureRow label={gs(lang, 'area')} f={area} lang={lang} unit=" km²" />}
      {fields.has('density') && c.population && c.areaKm2 && <Row label={gs(lang, 'density')}>{formatNumber(density(c.population.value, c.areaKm2), lang)}</Row>}
      {fields.has('languages') && c.languages.length > 0 && <Row label={gs(lang, 'languages')}><Chips items={c.languages.slice(0, 8)} /></Row>}
      {fields.has('currency') && c.currencies.length > 0 && <Row label={gs(lang, 'currency')}>{c.currencies.map((x) => `${x.name} (${x.code}${x.symbol ? ' ' + x.symbol : ''})`).join(', ')}</Row>}
      {fields.has('neighbours') && <Row label={gs(lang, 'neighbours')}>{neighbours.length ? <Chips items={neighbours.map((n) => countryName(n, lang))} onPick={(x) => { const n = neighbours.find((m) => countryName(m, lang) === x); if (n) onPickCountry(n.id); }} /> : '—'}</Row>}
      {fields.has('oceans') && (c.landlocked ? <Row label={gs(lang, 'coastWaters')}>{gs(lang, 'landlocked')}</Row> : waters.length > 0 && <Row label={gs(lang, 'coastWaters')}><Chips items={waters.slice(0, 6)} /></Row>)}
      {notes && fields.has('rivers') && notes.rivers.length > 0 && <Row label={gs(lang, 'riversLabel')}><Chips items={notes.rivers} /></Row>}
      {notes && fields.has('mountains') && notes.mountains.length > 0 && <Row label={gs(lang, 'mountainsLabel')}><Chips items={notes.mountains} /></Row>}
      {notes && fields.has('landmarks') && <Row label={gs(lang, 'landmarks')}><Chips items={notes.landmarks} /></Row>}
      {notes && fields.has('climate') && <Row label={gs(lang, 'climate')}>{notes.climate}</Row>}
      {notes && fields.has('facts') && <Row label={gs(lang, 'facts')}><ul className="list-disc pl-4">{notes.facts.map((f) => <li key={f}>{f}</li>)}</ul></Row>}
      {!notes && (fields.has('rivers') || fields.has('landmarks')) && <p className="text-xs font-semibold text-stone-500 sm:col-span-2 lg:col-span-1 xl:col-span-2">{gs(lang, 'notInSet')}</p>}
      {notes && lang !== 'English' && <p className="text-[11px] font-semibold text-stone-500 sm:col-span-2 lg:col-span-1 xl:col-span-2">{gs(lang, 'englishOnly')}</p>}
    </PanelShell>
  );
};

// ---------- continent / ocean ----------
export const ContinentPanel: React.FC<{ id: ContinentId; bundle: GeoBundle; lang: UiLang; speaking: boolean; onListen: () => void; onClose: () => void }> = ({ id, bundle, lang, speaking, onListen, onClose }) => {
  const c = CONTINENTS.find((x) => x.id === id)!;
  const count = Object.values(bundle.facts.countries).filter((x) => c.ne.includes(x.continent) && x.type === 'Sovereign country').length;
  return (
    <PanelShell id="geo-continent-panel" title={tx(c.name, lang)} lang={lang} speaking={speaking} onListen={onListen} onClose={onClose} badge={<span className="text-4xl" aria-hidden>🌍</span>}>
      <FigureRow label={gs(lang, 'area')} f={c.areaKm2} lang={lang} unit=" km²" />
      <Row label="Sovereign countries on this map">{count}</Row>
      <Row label={gs(lang, 'facts')}><ul className="list-disc space-y-1 pl-4">{c.facts.map((f, i) => <li key={i}>{tx(f, lang)}</li>)}</ul></Row>
    </PanelShell>
  );
};
export const continentSpeech = (id: ContinentId, lang: UiLang) => { const c = CONTINENTS.find((x) => x.id === id)!; return [tx(c.name, lang) + '.', ...c.facts.map((f) => tx(f, lang))].join(' '); };

export const OceanPanel: React.FC<{ id: OceanId; lang: UiLang; speaking: boolean; onListen: () => void; onClose: () => void }> = ({ id, lang, speaking, onListen, onClose }) => {
  const o = OCEANS.find((x) => x.id === id)!;
  return (
    <PanelShell id="geo-ocean-panel" title={tx(o.name, lang)} lang={lang} speaking={speaking} onListen={onListen} onClose={onClose} badge={<span className="text-4xl" aria-hidden>🌊</span>}>
      <FigureRow label={gs(lang, 'area')} f={o.areaKm2} lang={lang} unit=" km²" />
      <Row label={gs(lang, 'facts')}><ul className="list-disc space-y-1 pl-4">{o.facts.map((f, i) => <li key={i}>{tx(f, lang)}</li>)}</ul></Row>
    </PanelShell>
  );
};
export const oceanSpeech = (id: OceanId, lang: UiLang) => { const o = OCEANS.find((x) => x.id === id)!; return [tx(o.name, lang) + '.', ...o.facts.map((f) => tx(f, lang))].join(' '); };

// ---------- state ----------
export function stateSpeech(s: StateProfile, bundle: GeoBundle, band: GeoBand, lang: UiLang): string {
  const parts = [gs(lang, 'youSelected', { name: tx(s.name, lang) }), `${gs(lang, s.kind === 'state' ? 'kindState' : 'kindUt')}.`, `${gs(lang, 'capital')}: ${tx(s.capital, lang)}.`];
  const pop = stateCensus(bundle, s.id);
  if (BAND_INFO[band].stateFields.includes('population') && pop) parts.push(`${gs(lang, 'population')}: ${formatNumber(pop.value, lang)} (${gs(lang, 'kind_census', { year: 2011 })}).`);
  return parts.join(' ');
}

export const StatePanel: React.FC<{
  s: StateProfile; bundle: GeoBundle; band: GeoBand; lang: UiLang; speaking: boolean;
  onListen: () => void; onClose: () => void; onPickState: (id: string) => void; onPickCity: (name: string) => void; onCompare: () => void;
}> = ({ s, bundle, band, lang, speaking, onListen, onClose, onPickState, onPickCity, onCompare }) => {
  const fields = new Set<StateField>(BAND_INFO[band].stateFields);
  const nb = (bundle.stateNeighbours.get(s.id) || []).map(stateById).filter(Boolean) as StateProfile[];
  const pop = stateCensus(bundle, s.id);
  const area = bundle.stateArea.get(s.id) || null;
  const cities = bundle.cities.filter((c) => c.state === s.id).sort((a, b) => b.pop - a.pop).slice(0, 6);
  const listRow = (key: StateField, label: GeoKey, items: string[]) => fields.has(key) && items.length > 0 && <Row label={gs(lang, label)}><Chips items={items} /></Row>;
  return (
    <PanelShell id="geo-state-panel" title={tx(s.name, lang)} subtitle={`${gs(lang, s.kind === 'state' ? 'kindState' : 'kindUt')} · ${tx(REGION_NAMES[s.region], lang)}`} lang={lang} speaking={speaking} onListen={onListen} onClose={onClose}
      badge={<span className="text-4xl" aria-hidden>{s.kind === 'state' ? '🏛️' : '🏢'}</span>}
      actions={<button type="button" id="geo-compare-btn" onClick={onCompare} className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-violet-700 ring-1 ring-violet-300 hover:bg-violet-50">⚖️ {gs(lang, 'compare')}</button>}>
      <Row label={gs(lang, 'capital')} id="geo-state-capital">{tx(s.capital, lang)}</Row>
      {fields.has('formed') && <Row label={gs(lang, 'formed')}>{s.formed}</Row>}
      {fields.has('population') && <FigureRow label={gs(lang, 'population')} f={pop} lang={lang} id="geo-state-population" />}
      {fields.has('area') && <FigureRow label={gs(lang, 'area')} f={area} lang={lang} unit=" km²" />}
      {fields.has('density') && pop && area && <Row label={gs(lang, 'density') + ' (2011)'}>{formatNumber(density(pop.value, area.value), lang)}</Row>}
      {fields.has('languages') && <Row label={gs(lang, 'officialLanguages')}><Chips items={s.languages} /></Row>}
      {fields.has('coastal') && <Row label={gs(lang, s.coastal ? 'coastal' : 'notCoastal')}>{s.coastal ? '🌊' : '🏔️'}</Row>}
      {fields.has('neighbours') && <Row label={gs(lang, 'neighbours')}>{nb.length ? <Chips items={nb.map((n) => tx(n.name, lang))} onPick={(x) => { const n = nb.find((m) => tx(m.name, lang) === x); if (n) onPickState(n.id); }} /> : '—'}</Row>}
      {fields.has('cities') && cities.length > 0 && <Row label={gs(lang, 'majorCities')}><Chips items={cities.map((c) => c.name)} onPick={onPickCity} /></Row>}
      {listRow('rivers', 'riversLabel', s.rivers)}
      {listRow('features', 'mountainsLabel', s.features)}
      {listRow('places', 'landmarks', s.places)}
      {listRow('culture', 'culture', s.culture)}
      {listRow('history', 'history', s.history)}
      {listRow('economy', 'economy', s.economy)}
      {fields.has('facts') && <Row label={gs(lang, 'facts')}><ul className="list-disc pl-4">{s.facts.map((f) => <li key={f}>{f}</li>)}</ul></Row>}
      {lang !== 'English' && <p className="text-[11px] font-semibold text-stone-500 sm:col-span-2 lg:col-span-1 xl:col-span-2">{gs(lang, 'englishOnly')}</p>}
    </PanelShell>
  );
};

export const CityCard: React.FC<{ c: CityRecord; lang: UiLang; onClose: () => void }> = ({ c, lang, onClose }) => {
  const st = c.state ? stateById(c.state) : null;
  const isCap = !!st?.capitalCities.includes(c.name);
  return (
    <div id="geo-city-card" className="flex items-start gap-2 rounded-2xl bg-white p-3 shadow ring-1 ring-stone-200">
      <span aria-hidden className="text-2xl">{isCap ? '⭐' : '🏙️'}</span>
      <div className="flex-1 text-sm font-bold text-stone-800">
        <p className="font-black">{c.name}</p>
        {st && <p>{tx(st.name, lang)}{isCap ? ` · ${gs(lang, 'capital')}` : ''}</p>}
        <p className="text-xs text-stone-500">{c.lat.toFixed(2)}° N, {c.lon.toFixed(2)}° E</p>
      </div>
      <button type="button" onClick={onClose} aria-label={gs(lang, 'close')} className="text-stone-500">✕</button>
    </div>
  );
};

// ---------- compare ----------
export const ComparePanel: React.FC<{
  kind: 'country' | 'state'; a: string; b: string | null; bundle: GeoBundle; lang: UiLang;
  /** Population, area and density rows (Class 7+); younger classes compare capitals, places and languages. */
  numbers: boolean;
  onChangeB: (id: string) => void; onClose: () => void;
}> = ({ kind, a, b, bundle, lang, numbers, onChangeB, onClose }) => {
  const options = kind === 'country'
    ? Object.values(bundle.facts.countries).filter((c) => c.population && c.id !== a).map((c) => ({ id: c.id, name: countryName(c, lang) })).sort((x, y) => x.name.localeCompare(y.name))
    : INDIA_STATES.filter((s) => s.id !== a).map((s) => ({ id: s.id, name: tx(s.name, lang) }));
  const row = (id: string) => {
    if (kind === 'country') {
      const c = bundle.facts.countries[id];
      const cont = continentOfNe(c.continent);
      return { name: countryName(c, lang), capital: c.capital[0] || '—', where: cont ? tx(cont.name, lang) : c.continent, langs: c.languages.slice(0, 3).join(', ') || '—', pop: c.population, area: c.areaKm2 ? { value: c.areaKm2, kind: 'reference' as const, source: 'world-countries' } : null };
    }
    const s = stateById(id)!;
    return { name: tx(s.name, lang), capital: tx(s.capital, lang), where: tx(REGION_NAMES[s.region], lang), langs: s.languages.slice(0, 3).join(', ') || '—', pop: stateCensus(bundle, id), area: bundle.stateArea.get(id) || null };
  };
  const ra = row(a);
  const rb = b ? row(b) : null;
  const dens = (r: ReturnType<typeof row>) => (r.pop && r.area ? formatNumber(density(r.pop.value, r.area.value), lang) : '—');
  const cell = (f: Figure | null) => (f ? <>{formatNumber(f.value, lang)}<br /><span className="text-[10px] text-amber-700">{figureText(f, lang).note}</span></> : '—');
  return (
    <section id="geo-compare" aria-label={gs(lang, 'compare')} className="rounded-3xl border-2 border-sky-200 bg-sky-50 p-3">
      <div className="flex items-center gap-2">
        <h3 className="flex-1 text-base font-black text-sky-900">⚖️ {gs(lang, 'compare')}</h3>
        <button type="button" onClick={onClose} aria-label={gs(lang, 'close')} className="rounded-full bg-white px-2 py-0.5 text-sm font-black">✕</button>
      </div>
      <label className="mt-2 block text-xs font-bold text-sky-900">
        {gs(lang, 'compareWith')}
        <select id="geo-compare-select" value={b || ''} onChange={(e) => onChangeB(e.target.value)} className="mt-1 w-full rounded-xl border border-sky-300 bg-white p-2 text-sm font-bold">
          <option value="">—</option>
          {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      </label>
      {rb && (
        <table className="mt-3 w-full table-fixed text-left text-xs font-bold text-stone-800">
          <thead><tr><th className="w-1/3" /><th className="p-1">{ra.name}</th><th className="p-1">{rb.name}</th></tr></thead>
          <tbody className="divide-y divide-sky-200">
            <tr><th className="p-1 text-stone-500">{gs(lang, 'capital')}</th><td className="p-1">{ra.capital}</td><td className="p-1">{rb.capital}</td></tr>
            <tr><th className="p-1 text-stone-500">{gs(lang, kind === 'country' ? 'continent' : 'subregion')}</th><td className="p-1">{ra.where}</td><td className="p-1">{rb.where}</td></tr>
            <tr><th className="p-1 text-stone-500">{gs(lang, 'languages')}</th><td className="p-1">{ra.langs}</td><td className="p-1">{rb.langs}</td></tr>
            {numbers && <>
              <tr><th className="p-1 text-stone-500">{gs(lang, 'population')}</th><td className="p-1">{cell(ra.pop)}</td><td className="p-1">{cell(rb.pop)}</td></tr>
              <tr><th className="p-1 text-stone-500">{gs(lang, 'area')} (km²)</th><td className="p-1">{cell(ra.area)}</td><td className="p-1">{cell(rb.area)}</td></tr>
              <tr><th className="p-1 text-stone-500">{gs(lang, 'density')}</th><td className="p-1">{dens(ra)}</td><td className="p-1">{dens(rb)}</td></tr>
            </>}
          </tbody>
        </table>
      )}
    </section>
  );
};

export const Sources: React.FC<{ bundle: GeoBundle; lang: UiLang }> = ({ bundle, lang }) => (
  <details id="geo-sources" className="rounded-2xl bg-white/70 p-3 text-xs font-semibold text-stone-600 ring-1 ring-stone-200">
    <summary className="cursor-pointer font-black text-stone-700">ℹ️ {gs(lang, 'sources')}</summary>
    <ul className="mt-2 list-disc space-y-1 pl-4">
      {Object.entries(bundle.facts.meta).filter(([k]) => k !== 'built').map(([k, v]) => <li key={k}>{v}</li>)}
      <li>Flags: flag-icons (MIT licence).</li>
      <li>Rivers, mountains, seas and cities: Natural Earth (public domain).</li>
      <li>State and country notes: written for this app from standard school-geography facts; to be checked by a teacher.</li>
      <li>Data built on {bundle.facts.meta.built}.</li>
    </ul>
  </details>
);
