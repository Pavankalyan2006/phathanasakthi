// Student School Diary: what the teacher posted for this child's class and section,
// with filters, entry details, acknowledgements, "done" ticks and homework submission.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, FileText, Loader2, Paperclip, Search, Send, Trash2 } from 'lucide-react';
import type { UiLang } from '../../data/uiStrings';
import { ds, formatDay, formatInstant, LIMITS, MAX_FILE_BYTES, MAX_FILES, SCHOOL_CATEGORIES } from '../../data/diary';
import type { AttachmentMeta } from '../../data/diary';
import {
  ChildEntryDetail,
  ChildEntryRow,
  DiaryError,
  downloadDiaryFile,
  formatBytes,
  prepareUpload,
  studentDiary,
} from '../../services/diaryApi';
import { CategoryIcon, categoryTone, StatusPill } from './diaryBits';

const PAGE = 15;

export const SchoolDiary: React.FC<{ lang: UiLang; openId?: string | null; onOpened?: () => void; onChanged?: () => void }> = ({
  lang,
  openId,
  onOpened,
  onChanged,
}) => {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState<ChildEntryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const searchTimer = useRef<number | undefined>(undefined);
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => window.clearTimeout(searchTimer.current);
  }, [query]);

  const latest = useRef(0);
  const load = useCallback(
    async (offset: number) => {
      const ticket = ++latest.current;
      setLoading(true);
      setError(null);
      try {
        const r = await studentDiary.feed({ category, q: debouncedQuery, from, to, offset, limit: PAGE });
        if (ticket !== latest.current) return; // a newer filter's answer wins
        setTotal(r.total);
        setRows((prev) => (offset === 0 ? r.entries : [...prev, ...r.entries]));
      } catch (e) {
        setError(e instanceof DiaryError ? e.code : 'errServer');
      } finally {
        setLoading(false);
      }
    },
    [category, debouncedQuery, from, to],
  );
  useEffect(() => {
    load(0);
  }, [load]);

  useEffect(() => {
    if (openId) {
      setSelected(openId);
      onOpened?.();
    }
  }, [openId, onOpened]);

  if (selected) {
    return (
      <EntryDetail
        lang={lang}
        id={selected}
        onBack={() => {
          setSelected(null);
          load(0);
          onChanged?.();
        }}
      />
    );
  }

  const filtered = category !== 'all' || debouncedQuery || from || to;
  return (
    <section aria-labelledby="school-diary-heading" className="space-y-4">
      <h2 id="school-diary-heading" className="sr-only">
        {ds(lang, 'tabSchool')}
      </h2>
      <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm sm:p-4">
        <label className="relative block">
          <span className="sr-only">{ds(lang, 'searchSchool')}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ds(lang, 'searchSchool')}
            maxLength={80}
            className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            data-testid="diary-school-search"
          />
        </label>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label={ds(lang, 'cat_all')}>
          {['all', ...SCHOOL_CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                category === c ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-stone-300 bg-white text-stone-700 hover:border-indigo-400'
              }`}
            >
              {ds(lang, `cat_${c}`)}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3 text-xs">
          <label className="flex flex-col gap-1 font-bold text-stone-600">
            {ds(lang, 'from')}
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-stone-300 px-2 py-1.5 font-normal" />
          </label>
          <label className="flex flex-col gap-1 font-bold text-stone-600">
            {ds(lang, 'to')}
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-stone-300 px-2 py-1.5 font-normal" />
          </label>
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
                setFrom('');
                setTo('');
              }}
              className="rounded-lg px-3 py-1.5 font-bold text-indigo-700 hover:bg-indigo-50"
            >
              {ds(lang, 'clear')}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {ds(lang, error)}{' '}
          <button type="button" onClick={() => load(0)} className="font-bold underline">
            {ds(lang, 'retry')}
          </button>
        </div>
      )}

      {!error && !loading && rows.length === 0 && (
        <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500" data-testid="diary-school-empty">
          {filtered ? ds(lang, 'noMatches') : ds(lang, 'noSchoolEntries')}
        </p>
      )}

      <ul className="space-y-3" data-testid="diary-school-list">
        {rows.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => setSelected(r.id)}
              className={`group w-full rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                r.viewed ? 'border-stone-200' : 'border-indigo-300 ring-1 ring-indigo-100'
              }`}
              data-testid={`diary-entry-${r.id}`}
            >
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${categoryTone(r.category)}`}>
                  <CategoryIcon category={r.category} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="text-stone-500">{ds(lang, `cat_${r.category}`)}</span>
                    {r.subject && <span className="text-stone-400">· {r.subject}</span>}
                    {!r.viewed && <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white">{ds(lang, 'newBadge', { n: '' }).trim()}</span>}
                    {r.status === 'cancelled' && <span className="rounded-full bg-stone-200 px-2 py-0.5 text-stone-700">{ds(lang, 'cancelled')}</span>}
                    {r.requiresAck && !r.acknowledged && r.status === 'published' && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">{ds(lang, 'ackButton')}</span>
                    )}
                    {r.newFeedback && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">{ds(lang, 'newFeedback')}</span>}
                  </div>
                  <p className={`mt-1 font-black text-stone-900 ${r.status === 'cancelled' ? 'line-through decoration-stone-400' : ''}`}>{r.title}</p>
                  <p className="mt-1 line-clamp-2 whitespace-pre-line text-sm text-stone-600">{r.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                    <span>{ds(lang, 'publishedOn', { date: formatDay(r.publishOn, lang) })}</span>
                    {r.dueOn && <span className="font-bold text-stone-700">{ds(lang, 'dueOn', { date: formatDay(r.dueOn, lang) + (r.dueTime ? ` ${r.dueTime}` : '') })}</span>}
                    {r.eventDate && <span className="font-bold text-stone-700">{ds(lang, 'onDate', { date: formatDay(r.eventDate, lang, true) })}</span>}
                    {r.attachments?.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Paperclip className="h-3 w-3" aria-hidden /> {r.attachments.length}
                      </span>
                    )}
                    {r.taskStatus !== 'info' && <StatusPill lang={lang} status={r.taskStatus} />}
                  </div>
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {loading && (
        <p className="flex items-center justify-center gap-2 py-4 text-sm text-stone-500" aria-live="polite">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {ds(lang, 'loading')}
        </p>
      )}
      {!loading && rows.length < total && (
        <div className="text-center">
          <button type="button" onClick={() => load(rows.length)} className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-50">
            {ds(lang, 'loadMore')}
          </button>
        </div>
      )}
    </section>
  );
};

// ---------------- one entry ----------------

const EntryDetail: React.FC<{ lang: UiLang; id: string; onBack: () => void }> = ({ lang, id, onBack }) => {
  const [data, setData] = useState<ChildEntryDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [text, setText] = useState('');
  const [files, setFiles] = useState<AttachmentMeta[]>([]);
  const [dirty, setDirty] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const d = await studentDiary.entry(id);
      setData(d);
      const s = d.submission;
      setText(s ? (s.draftText ?? (s.status === 'returned' || s.status === 'draft' ? s.text : '')) || '' : '');
      setFiles(d.pendingFiles);
      setDirty(false);
    } catch (e) {
      setError(e instanceof DiaryError ? e.code : 'errServer');
    }
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (data) headingRef.current?.focus();
  }, [data?.entry.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Warn before leaving with unsent writing.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const back = () => {
    if (dirty && !window.confirm(ds(lang, 'unsavedWarning'))) return;
    onBack();
  };

  if (error)
    return (
      <div className="space-y-3">
        <BackButton lang={lang} onClick={onBack} />
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {ds(lang, error)}
        </p>
      </div>
    );
  if (!data)
    return (
      <p className="flex items-center gap-2 py-8 text-sm text-stone-500" aria-live="polite">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {ds(lang, 'loading')}
      </p>
    );

  const { entry, receipt, submission } = data;
  const mode = entry.submission.mode;
  const sendsWork = mode === 'text' || mode === 'file' || mode === 'text_or_file';
  const canSend = sendsWork && !data.block;
  const sent = submission && submission.version > 0;

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    setNotice(null);
    try {
      await fn();
    } catch (e) {
      setNotice({ tone: 'err', text: ds(lang, e instanceof DiaryError ? e.code : 'errServer') });
    } finally {
      setBusy(null);
    }
  };

  const pickFiles = async (list: FileList | null) => {
    if (!list) return;
    for (const f of Array.from(list)) {
      if (files.length >= MAX_FILES) {
        setNotice({ tone: 'err', text: ds(lang, 'errTooManyFiles') });
        break;
      }
      await run('upload', async () => {
        const prepared = await prepareUpload(f, MAX_FILE_BYTES);
        if (typeof prepared === 'string') throw new DiaryError(prepared, 400);
        const { file } = await studentDiary.uploadFile(entry.id, prepared);
        setFiles((prev) => [...prev, file]);
        setDirty(true);
      });
    }
    if (fileInput.current) fileInput.current.value = '';
  };

  const send = (draft: boolean) =>
    run(draft ? 'draft' : 'send', async () => {
      await studentDiary.submit(entry.id, { text, fileIds: files.map((f) => f.id), draft });
      await load();
      setNotice({ tone: 'ok', text: ds(lang, draft ? 'draftSaved' : 'sent') });
    });

  return (
    <article className="space-y-4" aria-labelledby="diary-entry-title" data-testid="diary-entry-detail">
      <BackButton lang={lang} onClick={back} />
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${categoryTone(entry.category)}`}>
            <CategoryIcon category={entry.category} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-stone-500">
              {ds(lang, `cat_${entry.category}`)}
              {entry.subject && ` · ${entry.subject}`}
            </p>
            <h2 id="diary-entry-title" ref={headingRef} tabIndex={-1} className="mt-1 text-xl font-black text-stone-900 focus:outline-none">
              {entry.title}
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {ds(lang, 'byTeacher', { name: entry.teacherName })} · {ds(lang, 'publishedOn', { date: formatDay(entry.publishOn, lang) })}
              {entry.editedAt && ` · ${ds(lang, 'edited')}`}
            </p>
          </div>
          {data.taskStatus !== 'info' && <StatusPill lang={lang} status={data.taskStatus} />}
        </div>

        {entry.status === 'cancelled' && (
          <p className="mt-4 rounded-xl bg-stone-100 p-3 text-sm font-bold text-stone-700" role="status">
            {ds(lang, 'cancelled')}
          </p>
        )}

        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {entry.dueOn && <Fact label={ds(lang, 'dueOn', { date: '' }).trim()} value={`${formatDay(entry.dueOn, lang, true)}${entry.dueTime ? ` · ${entry.dueTime}` : ''}`} />}
          {entry.eventDate && <Fact label={ds(lang, 'onDate', { date: '' }).trim()} value={formatDay(entry.eventDate, lang, true)} />}
          {(entry.startTime || entry.endTime) && <Fact label={ds(lang, 'time')} value={[entry.startTime, entry.endTime].filter(Boolean).join(' – ')} />}
          {entry.venue && <Fact label={ds(lang, 'venue')} value={entry.venue} />}
        </dl>

        {/* Teacher-written text is shown as written: never translated. */}
        <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-stone-800">{entry.description}</p>
        {entry.instructions && (
          <div className="mt-4 rounded-xl bg-amber-50 p-3">
            <p className="text-xs font-black uppercase tracking-wide text-amber-800">{ds(lang, 'instructions')}</p>
            <p className="mt-1 whitespace-pre-line text-sm text-stone-800">{entry.instructions}</p>
          </div>
        )}

        {entry.attachments?.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-black uppercase tracking-wide text-stone-500">{ds(lang, 'attachments')}</p>
            <ul className="mt-2 space-y-2">
              {entry.attachments.map((a) => (
                <li key={a.id}>
                  <FileRow lang={lang} file={a} onError={(code) => setNotice({ tone: 'err', text: ds(lang, code) })} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {entry.requiresAck && entry.status === 'published' && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            {receipt.acknowledgedAt ? (
              <p className="flex items-center gap-2 text-sm font-bold text-emerald-800" data-testid="diary-acknowledged">
                <CheckCircle2 className="h-5 w-5" aria-hidden /> {ds(lang, 'acknowledged')} · {formatInstant(receipt.acknowledgedAt, lang)}
              </p>
            ) : (
              <>
                <p className="text-sm text-amber-900">{ds(lang, 'ackNeeded')}</p>
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => run('ack', async () => {
                    await studentDiary.acknowledge(entry.id);
                    await load();
                  })}
                  className="mt-3 rounded-xl bg-amber-500 px-4 py-2 text-sm font-black text-white hover:bg-amber-600 disabled:opacity-60"
                  data-testid="diary-ack"
                >
                  {busy === 'ack' ? ds(lang, 'sending') : ds(lang, 'ackButton')}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {mode === 'self' && entry.status === 'published' && (
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-bold text-stone-800">
            <input
              type="checkbox"
              className="h-5 w-5 accent-emerald-600"
              checked={!!receipt.selfDoneAt}
              disabled={!!busy}
              onChange={(e) =>
                run('done', async () => {
                  await studentDiary.markDone(entry.id, e.target.checked);
                  await load();
                })
              }
              data-testid="diary-self-done"
            />
            {receipt.selfDoneAt ? ds(lang, 'markNotDone') : ds(lang, 'markDone')}
          </label>
          {receipt.selfDoneAt && <p className="mt-2 text-xs text-stone-500">{ds(lang, 'selfMarked')}</p>}
        </div>
      )}

      {sendsWork && (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm" aria-labelledby="your-work">
          <h3 id="your-work" className="text-lg font-black text-stone-900">
            {ds(lang, 'yourWork')}
          </h3>

          {submission?.feedback && (
            <div className={`mt-3 rounded-xl p-3 text-sm ${submission.feedback.action === 'returned' ? 'bg-rose-50 text-rose-900' : 'bg-emerald-50 text-emerald-900'}`} data-testid="diary-feedback">
              <p className="text-xs font-black uppercase tracking-wide">
                {ds(lang, 'feedback')} · {submission.feedback.byName} · {formatInstant(submission.feedback.at, lang)}
              </p>
              {submission.feedback.text && <p className="mt-1 whitespace-pre-line">{submission.feedback.text}</p>}
            </div>
          )}

          {sent && (
            <p className="mt-3 text-xs text-stone-500">
              {ds(lang, 'version', { n: submission!.version })} · {ds(lang, 'submittedAt', { date: formatInstant(submission!.submittedAt!, lang) })}
              {submission!.isLate && ` · ${ds(lang, 'st_late')}`}
            </p>
          )}

          {data.block && data.block !== 'errNoSubmission' && <p className="mt-3 rounded-xl bg-stone-100 p-3 text-sm text-stone-700">{ds(lang, data.block)}</p>}
          {canSend && data.late && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{ds(lang, 'lateAllowed')}</p>}

          {canSend && (
            <div className="mt-4 space-y-3">
              {mode !== 'file' && (
                <label className="block">
                  <span className="text-sm font-bold text-stone-700">{ds(lang, 'writeAnswer')}</span>
                  <textarea
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      setDirty(true);
                    }}
                    maxLength={LIMITS.submissionText}
                    rows={6}
                    className="mt-1 w-full rounded-xl border border-stone-300 p-3 text-[15px] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    data-testid="diary-answer"
                  />
                  <span className="block text-right text-[11px] text-stone-400">
                    {text.length}/{LIMITS.submissionText}
                  </span>
                </label>
              )}
              {mode !== 'text' && (
                <div>
                  <p className="text-xs text-stone-500">{ds(lang, 'fileRules')}</p>
                  <ul className="mt-2 space-y-2">
                    {files.map((f) => (
                      <li key={f.id} className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm">
                        <FileText className="h-4 w-4 text-stone-500" aria-hidden />
                        <span className="min-w-0 flex-1 truncate">{f.name}</span>
                        <span className="text-xs text-stone-500">{formatBytes(f.size)}</span>
                        <button
                          type="button"
                          aria-label={`${ds(lang, 'remove')} ${f.name}`}
                          onClick={() =>
                            run('remove', async () => {
                              await studentDiary.removeFile(entry.id, f.id);
                              setFiles((prev) => prev.filter((x) => x.id !== f.id));
                            })
                          }
                          className="rounded-lg p-1 text-stone-500 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {files.length < MAX_FILES && (
                    <>
                      <input
                        ref={fileInput}
                        type="file"
                        accept="application/pdf,image/jpeg,image/png,image/webp"
                        multiple
                        className="sr-only"
                        id="diary-file-input"
                        onChange={(e) => pickFiles(e.target.files)}
                        data-testid="diary-file-input"
                      />
                      <label
                        htmlFor="diary-file-input"
                        className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-indigo-300 px-4 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50"
                      >
                        {busy === 'upload' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Paperclip className="h-4 w-4" aria-hidden />}
                        {busy === 'upload' ? ds(lang, 'uploading') : ds(lang, 'addFile')}
                      </label>
                    </>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => send(false)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-black text-white shadow hover:bg-indigo-700 disabled:opacity-60"
                  data-testid="diary-submit"
                >
                  {busy === 'send' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
                  {busy === 'send' ? ds(lang, 'sending') : sent ? ds(lang, 'resubmit') : ds(lang, 'submit')}
                </button>
                {mode !== 'file' && (
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => send(true)}
                    className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
                    data-testid="diary-save-draft"
                  >
                    {busy === 'draft' ? ds(lang, 'saving') : ds(lang, 'saveDraft')}
                  </button>
                )}
              </div>
            </div>
          )}

          {sent && (
            <details className="mt-4 rounded-xl bg-stone-50 p-3 text-sm">
              <summary className="cursor-pointer font-bold text-stone-700">{ds(lang, 'history')}</summary>
              <ol className="mt-2 space-y-3">
                {[...submission!.history].reverse().map((v) => (
                  <li key={v.version} className="border-l-2 border-indigo-200 pl-3">
                    <p className="text-xs font-bold text-stone-500">
                      {ds(lang, 'version', { n: v.version })} · {formatInstant(v.submittedAt, lang)}
                      {v.isLate && ` · ${ds(lang, 'st_late')}`}
                    </p>
                    {v.text && <p className="mt-1 whitespace-pre-line text-stone-800">{v.text}</p>}
                    {v.files.map((f) => (
                      <FileRow key={f.id} lang={lang} file={f} onError={(code) => setNotice({ tone: 'err', text: ds(lang, code) })} />
                    ))}
                  </li>
                ))}
              </ol>
            </details>
          )}
        </section>
      )}

      {notice && (
        <p
          role={notice.tone === 'err' ? 'alert' : 'status'}
          className={`rounded-xl p-3 text-sm font-bold ${notice.tone === 'err' ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}
          data-testid="diary-notice"
        >
          {notice.text}
        </p>
      )}
    </article>
  );
};

const Fact: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-xl bg-stone-50 px-3 py-2">
    <dt className="text-[11px] font-bold uppercase tracking-wide text-stone-500">{label}</dt>
    <dd className="font-bold text-stone-800">{value}</dd>
  </div>
);

const BackButton: React.FC<{ lang: UiLang; onClick: () => void }> = ({ lang, onClick }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold text-indigo-700 hover:bg-indigo-50" data-testid="diary-back-to-list">
    <ArrowLeft className="h-4 w-4" aria-hidden /> {ds(lang, 'back')}
  </button>
);

export const FileRow: React.FC<{ lang: UiLang; file: AttachmentMeta; onError: (code: string) => void }> = ({ lang, file, onError }) => {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-sm">
      <FileText className="h-4 w-4 shrink-0 text-stone-500" aria-hidden />
      <span className="min-w-0 flex-1 truncate">{file.name}</span>
      <span className="text-xs text-stone-500">{formatBytes(file.size)}</span>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await downloadDiaryFile(file);
          } catch (e) {
            onError(e instanceof DiaryError ? e.code : 'errServer');
          } finally {
            setBusy(false);
          }
        }}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-bold text-indigo-700 hover:bg-indigo-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
        {ds(lang, 'download')}
      </button>
    </div>
  );
};

