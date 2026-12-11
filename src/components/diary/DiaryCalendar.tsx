// The child's calendar: school items (homework due dates, exams, events, holidays, notices)
// together with the child's own journal days and goal target dates. Month, week, day and list.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import type { UiLang } from '../../data/uiStrings';
import { addDays, CALENDAR_KINDS, ds, formatDay, formatMonth, monthGrid, weekdayNames } from '../../data/diary';
import type { CalendarItem, CalendarKind } from '../../data/diary';
import { DiaryError, studentDiary } from '../../services/diaryApi';

type Mode = 'month' | 'week' | 'day' | 'list';

const KIND_TONE: Record<CalendarKind, string> = {
  school: 'bg-sky-100 text-sky-900 border-sky-300',
  homework: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  exam: 'bg-rose-100 text-rose-900 border-rose-300',
  event: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  holiday: 'bg-lime-100 text-lime-900 border-lime-300',
  journal: 'bg-violet-100 text-violet-900 border-violet-300',
  goal: 'bg-amber-100 text-amber-900 border-amber-300',
};
const KIND_MARK: Record<CalendarKind, string> = { school: '📢', homework: '✏️', exam: '📝', event: '🎉', holiday: '🌞', journal: '📓', goal: '🎯' };

const mondayOf = (day: string) => addDays(day, -((new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7));

export const DiaryCalendar: React.FC<{ lang: UiLang; today: string; onOpen: (item: CalendarItem) => void }> = ({ lang, today, onOpen }) => {
  const [mode, setMode] = useState<Mode>('month');
  const [cursor, setCursor] = useState(today);
  const [kinds, setKinds] = useState<Set<CalendarKind>>(() => new Set(CALENDAR_KINDS));
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const year = Number(cursor.slice(0, 4));
  const month = Number(cursor.slice(5, 7));
  const grid = useMemo(() => monthGrid(year, month), [year, month]);
  const range = useMemo((): [string, string] => {
    if (mode === 'month') return [grid[0][0], grid[grid.length - 1][6]];
    if (mode === 'week') {
      const m = mondayOf(cursor);
      return [m, addDays(m, 6)];
    }
    if (mode === 'day') return [cursor, cursor];
    return [cursor, addDays(cursor, 60)];
  }, [mode, cursor, grid]);

  const latest = React.useRef(0);
  const load = useCallback(async () => {
    const ticket = ++latest.current;
    setLoading(true);
    setError(null);
    try {
      const r = await studentDiary.calendar(range[0], range[1]);
      if (ticket !== latest.current) return; // moving months quickly: only the last answer counts
      setItems(r.items);
    } catch (e) {
      setError(e instanceof DiaryError ? e.code : 'errServer');
    } finally {
      setLoading(false);
    }
  }, [range]);
  useEffect(() => {
    load();
  }, [load]);

  const shown = items.filter((i) => kinds.has(i.kind));
  const byDay = useMemo(() => {
    const m = new Map<string, CalendarItem[]>();
    shown.forEach((i) => m.set(i.date, [...(m.get(i.date) || []), i]));
    return m;
  }, [shown]);

  const step = (dir: 1 | -1) => {
    if (mode === 'month') {
      const d = new Date(Date.UTC(year, month - 1 + dir, 1));
      setCursor(d.toISOString().slice(0, 10));
    } else setCursor(addDays(cursor, dir * (mode === 'week' ? 7 : mode === 'day' ? 1 : 30)));
  };
  const title =
    mode === 'month'
      ? formatMonth(year, month, lang)
      : mode === 'week'
        ? `${formatDay(range[0], lang)} – ${formatDay(range[1], lang)}`
        : mode === 'day'
          ? formatDay(cursor, lang, true)
          : `${formatDay(range[0], lang)} – ${formatDay(range[1], lang)}`;

  const Item: React.FC<{ i: CalendarItem; compact?: boolean }> = ({ i, compact }) => (
    <button
      type="button"
      onClick={() => onOpen(i)}
      className={`flex w-full items-center gap-1 rounded-md border px-1.5 py-0.5 text-left ${compact ? 'text-[11px]' : 'text-sm'} font-bold ${KIND_TONE[i.kind]} ${i.cancelled ? 'line-through opacity-60' : ''}`}
      title={`${ds(lang, `k_${i.kind}`)}: ${i.title}`}
    >
      <span aria-hidden>{KIND_MARK[i.kind]}</span>
      {i.time && !compact && <span className="font-normal">{i.time}</span>}
      <span className="truncate">
        <span className="sr-only">{ds(lang, `k_${i.kind}`)}: </span>
        {i.title}
      </span>
    </button>
  );

  return (
    <section aria-labelledby="diary-cal-title" className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm sm:p-4" data-testid="diary-calendar">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => step(-1)} aria-label={ds(lang, 'prevMonth')} className="rounded-lg p-2 hover:bg-stone-100">
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <h3 id="diary-cal-title" className="min-w-0 flex-1 text-center text-base font-black text-stone-900 sm:flex-none sm:text-left" aria-live="polite">
          {title}
        </h3>
        <button type="button" onClick={() => step(1)} aria-label={ds(lang, 'nextMonth')} className="rounded-lg p-2 hover:bg-stone-100">
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
        <button type="button" onClick={() => setCursor(today)} className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-bold">
          {ds(lang, 'today')}
        </button>
        <div className="ml-auto flex rounded-xl bg-stone-100 p-1" role="group" aria-label={ds(lang, 'calendar')}>
          {(['month', 'week', 'day', 'list'] as Mode[]).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`rounded-lg px-3 py-1 text-xs font-bold ${mode === m ? 'bg-white text-stone-900 shadow' : 'text-stone-600'}`}>
              {ds(lang, m)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={ds(lang, 'cat_all')}>
        {CALENDAR_KINDS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kinds.has(k)}
            onClick={() =>
              setKinds((prev) => {
                const n = new Set(prev);
                if (n.has(k)) n.delete(k);
                else n.add(k);
                return n;
              })
            }
            className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${kinds.has(k) ? KIND_TONE[k] : 'border-stone-200 bg-white text-stone-400 line-through'}`}
          >
            <span aria-hidden>{KIND_MARK[k]}</span> {ds(lang, `k_${k}`)}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
          {ds(lang, error)}{' '}
          <button type="button" className="font-bold underline" onClick={load}>
            {ds(lang, 'retry')}
          </button>
        </p>
      )}
      {loading && (
        <p className="mt-3 flex items-center gap-2 text-xs text-stone-500" aria-live="polite">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> {ds(lang, 'loading')}
        </p>
      )}

      {mode === 'month' && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] table-fixed border-collapse text-xs" role="grid">
            <thead>
              <tr>
                {weekdayNames(lang).map((w) => (
                  <th key={w} scope="col" className="pb-1 font-bold text-stone-500">
                    {w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.map((week) => (
                <tr key={week[0]}>
                  {week.map((d) => {
                    const list = byDay.get(d) || [];
                    const inMonth = Number(d.slice(5, 7)) === month;
                    return (
                      <td key={d} className={`h-24 border border-stone-100 p-1 align-top ${inMonth ? 'bg-white' : 'bg-stone-50 text-stone-400'}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setCursor(d);
                            setMode('day');
                          }}
                          aria-label={`${formatDay(d, lang, true)}${list.length ? `, ${list.length}` : ''}`}
                          className={`mb-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${d === today ? 'bg-indigo-600 text-white' : 'hover:bg-stone-100'}`}
                        >
                          {Number(d.slice(8))}
                        </button>
                        <div className="space-y-0.5">
                          {list.slice(0, 3).map((i) => (
                            <Item key={i.key} i={i} compact />
                          ))}
                          {list.length > 3 && (
                            <button type="button" onClick={() => { setCursor(d); setMode('day'); }} className="text-[10px] font-bold text-indigo-700">
                              +{list.length - 3}
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {mode === 'week' && (
        <div className="mt-3 grid gap-2 sm:grid-cols-7">
          {Array.from({ length: 7 }, (_, k) => addDays(range[0], k)).map((d) => (
            <div key={d} className={`rounded-xl border p-2 ${d === today ? 'border-indigo-400' : 'border-stone-200'}`}>
              <p className="text-xs font-black text-stone-600">{formatDay(d, lang, true)}</p>
              <div className="mt-1 space-y-1">
                {(byDay.get(d) || []).map((i) => (
                  <Item key={i.key} i={i} compact />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {(mode === 'day' || mode === 'list') && (
        <div className="mt-3 space-y-3">
          {shown.length === 0 && !loading && <p className="rounded-xl bg-stone-50 p-6 text-center text-sm text-stone-500">{ds(lang, 'nothingThisDay')}</p>}
          {[...byDay.entries()].map(([d, list]) => (
            <div key={d}>
              {mode === 'list' && <p className="mb-1 text-xs font-black uppercase tracking-wide text-stone-500">{formatDay(d, lang, true)}</p>}
              <div className="space-y-1.5">
                {list.map((i) => (
                  <Item key={i.key} i={i} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
