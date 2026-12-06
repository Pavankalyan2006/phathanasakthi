import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { CLASS_NUMBERS } from '../../data/exercises/catalogue';
import { ContentOverride } from '../../data/exercises/content';
import { EXERCISE_MODULES, ExerciseEpisode, ExerciseModule, InstructorId, Text } from '../../data/exercises/types';
import { UI_LANGS, UiLang } from '../../data/uiStrings';
import { ReviewAction, ReviewCounts, ReviewStatus } from '../../data/exercises/review';
import { ApiError, ContentDetail, ContentListItem, schoolExercisesApi } from '../../services/exercisesApi';
import { DEFAULT_INSTRUCTOR } from '../../data/exercises/characters';

// The player (and its 3D guide) loads only when a reviewer opens a preview.
const EpisodePlayer = lazy(() => import('../exercises/EpisodePlayer'));

// Curriculum review + publication, and the episode text editor.
// Review: every built-in episode starts "awaiting review" and hidden from
// children. The superadmin records a qualified instructor's review (name,
// qualification, confirmation that steps, safety and age fit were checked),
// then publishes. Approving never publishes; nothing unreviewed can be published.
// Text edits: the 1,000 built-in episodes are code; an edit is stored
// on top (title, introduction, step wording per language, extra safety lines,
// approved media links). Draft → Publish (needs the name of whoever checked
// its safety) → Archive (the built-in text returns). Every change is audited.
// Only the superadmin can edit; headmasters see it read-only.

const STATUS_STYLE: Record<ContentListItem['status'], string> = {
  built_in: 'bg-stone-100 text-stone-600',
  draft: 'bg-amber-100 text-amber-900',
  published: 'bg-emerald-100 text-emerald-900',
  archived: 'bg-stone-200 text-stone-600',
};
const STATUS_LABEL: Record<ContentListItem['status'], string> = { built_in: 'Built-in text', draft: 'Text edit: draft', published: 'Text edit: live', archived: 'Text edit: archived' };
const REVIEW_LABEL: Record<ReviewStatus, string> = { awaiting_review: 'Awaiting review', approved: 'Reviewed', changes_requested: 'Changes requested' };
const REVIEW_STYLE: Record<ReviewStatus, string> = {
  awaiting_review: 'bg-amber-50 text-amber-900 ring-1 ring-amber-300',
  approved: 'bg-sky-50 text-sky-900 ring-1 ring-sky-300',
  changes_requested: 'bg-rose-50 text-rose-800 ring-1 ring-rose-300',
};

type Draft = {
  title: Text;
  intro: Text;
  steps: Text[];
  extraSafety: Text[];
  videoUrl: string;
  lottieUrl: string;
  posterUrl: string;
};

const emptyText = (): Text => ({ English: '', Telugu: '', Hindi: '' });
const merge = (base: Text, over?: Partial<Text>): Text => ({ ...base, ...(over || {}) });

function draftFrom(episode: ExerciseEpisode, o: ContentOverride | null): Draft {
  const live = o && o.status !== 'archived' ? o : null;
  return {
    title: merge(episode.title, live?.title),
    intro: merge(episode.intro, live?.intro),
    steps: episode.steps.map((s, i) => merge(s.text, live?.steps?.[String(i)])),
    extraSafety: (live?.extraSafety || []).map((t) => ({ ...emptyText(), ...t })),
    videoUrl: live?.media?.videoUrl || '',
    lottieUrl: live?.media?.lottieUrl || '',
    posterUrl: live?.media?.posterUrl || '',
  };
}

const sameText = (a: Text, b: Text) => UI_LANGS.every((l) => (a[l] || '').trim() === (b[l] || '').trim());

/** Only what differs from the built-in episode is sent. */
function overrideFrom(episode: ExerciseEpisode, d: Draft): Partial<ContentOverride> {
  const steps: Record<string, Text> = {};
  d.steps.forEach((t, i) => {
    if (!sameText(t, episode.steps[i].text)) steps[String(i)] = t;
  });
  return {
    ...(sameText(d.title, episode.title) ? {} : { title: d.title }),
    ...(sameText(d.intro, episode.intro) ? {} : { intro: d.intro }),
    ...(Object.keys(steps).length ? { steps } : {}),
    ...(d.extraSafety.some((t) => t.English.trim()) ? { extraSafety: d.extraSafety.filter((t) => t.English.trim() || t.Telugu.trim() || t.Hindi.trim()) } : {}),
    media: { videoUrl: d.videoUrl.trim() || null, lottieUrl: d.lottieUrl.trim() || null, posterUrl: d.posterUrl.trim() || null },
  };
}

export const ExerciseContentPanel: React.FC = () => {
  const [module, setModule] = useState<ExerciseModule>('yoga');
  const [classNum, setClassNum] = useState(1);
  const [list, setList] = useState<ContentListItem[] | null>(null);
  const [counts, setCounts] = useState<ReviewCounts | null>(null);
  const [canEdit, setCanEdit] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    setError('');
    try {
      const r = await schoolExercisesApi.contentList(module, classNum);
      setList(r.episodes);
      setCounts(r.publication);
      setCanEdit(r.canEdit);
      setSelected(new Set());
    } catch (e) {
      setList(null);
      setError(e instanceof Error ? e.message : 'Could not load.');
    }
  }, [module, classNum]);

  useEffect(() => {
    setList(null);
    void loadList();
  }, [loadList]);

  return (
    <section id="exercise-content" className="overflow-hidden rounded-3xl border border-stone-200 bg-white text-stone-900 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-stone-100 px-5 py-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-lg font-black">Exercise episodes (content)</h2>
          <p className="text-xs text-stone-600">
            Children see an episode only after a qualified instructor's review is recorded and it is published. Text edits are separate: an edit
            reaches children only once it is published with the name of the person who checked its safety. Telugu/Hindi left empty fall back to English.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <label className="flex flex-col">
            Module
            <select value={module} onChange={(e) => setModule(e.target.value as ExerciseModule)} className="rounded-lg border border-stone-300 px-2 py-1">
              {EXERCISE_MODULES.map((m) => (
                <option key={m} value={m}>
                  {m === 'yoga' ? 'Yoga' : 'Karate'}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col">
            Class
            <select value={classNum} onChange={(e) => setClassNum(Number(e.target.value))} className="rounded-lg border border-stone-300 px-2 py-1">
              {CLASS_NUMBERS.map((n) => (
                <option key={n} value={n}>
                  Class {n}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="p-4 sm:p-5">
        {error && <p role="alert" className="mb-3 rounded-xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">{error}</p>}
        {!list && !error && (
          <p className="flex items-center gap-2 text-xs font-bold text-stone-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </p>
        )}
        {counts && (
          <p className="mb-3 rounded-2xl bg-stone-50 px-4 py-2 text-sm" role="status">
            <b>
              Class {classNum} {module === 'yoga' ? 'Yoga' : 'Karate'}:
            </b>{' '}
            {counts.published} of {counts.total} published to children · {counts.approved} reviewed · {counts.awaiting_review} awaiting review ·{' '}
            {counts.changes_requested} changes requested
          </p>
        )}
        {list && canEdit && <ReviewBar list={list} selected={selected} setSelected={setSelected} onDone={loadList} />}
        {list && (
          <ul className="grid gap-2 md:grid-cols-2">
            {list.map((e) => (
              <li key={e.id} className="flex items-stretch gap-2">
                {canEdit && (
                  <input
                    type="checkbox"
                    aria-label={`Select episode ${e.number}`}
                    checked={selected.has(e.id)}
                    onChange={(ev) =>
                      setSelected((cur) => {
                        const next = new Set(cur);
                        if (ev.target.checked) next.add(e.id);
                        else next.delete(e.id);
                        return next;
                      })
                    }
                    className="mt-4 h-5 w-5 shrink-0"
                  />
                )}
                <button
                  type="button"
                  onClick={() => setOpenId(e.id)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-stone-200 p-3 text-left hover:border-emerald-400 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
                >
                  <span className="w-8 text-sm font-black text-stone-500">{e.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{e.title}</span>
                    <span className="block text-xs text-stone-500">
                      {e.level} · {e.kind} · {e.id}
                      {e.review.reviewedBy ? ` · reviewed by ${e.review.reviewedBy}` : ''}
                      {e.version ? ` · v${e.version}` : ''}
                      {e.updatedBy ? ` · ${e.updatedBy}` : ''}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-black ${REVIEW_STYLE[e.review.status]}`}>{REVIEW_LABEL[e.review.status]}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-black ${e.review.published ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-600'}`}>
                      {e.review.published ? '● Published' : '○ Not published'}
                    </span>
                    {e.status !== 'built_in' && <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[e.status]}`}>{STATUS_LABEL[e.status]}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {openId && (
        <EpisodeEditor
          id={openId}
          onClose={() => {
            setOpenId(null);
            void loadList();
          }}
        />
      )}
    </section>
  );
};

const ReviewBar: React.FC<{
  list: ContentListItem[];
  selected: Set<string>;
  setSelected: (s: Set<string>) => void;
  onDone: () => void;
}> = ({ list, selected, setSelected, onDone }) => {
  const [action, setAction] = useState<ReviewAction>('approve');
  const [reviewedBy, setReviewedBy] = useState('');
  const [qualification, setQualification] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const ids = [...selected];
  const pick = (f: (e: ContentListItem) => boolean) => setSelected(new Set(list.filter(f).map((e) => e.id)));
  const submit = async () => {
    setBusy(true);
    setErrors([]);
    setMessage('');
    try {
      const r = await schoolExercisesApi.review({ episodeIds: ids, action, reviewedBy, qualification, confirmSafety: confirm, note });
      setMessage(`${r.done.length} episode(s) updated${r.refused.length ? `; ${r.refused.length} refused: ${r.refused[0].errors[0]}` : ''}.`);
      setConfirm(false);
      onDone();
    } catch (e) {
      setErrors(e instanceof ApiError && e.errors.length ? e.errors : [e instanceof Error ? e.message : 'Could not save.']);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mb-4 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 text-sm">
      <h3 className="font-black">Curriculum review and publication</h3>
      <p className="mt-1 text-xs text-stone-600">
        Record the review of a qualified yoga/PE or karate instructor who has read every step, the safety lines and the age fit. Approving does not
        publish; publish separately. Only reviewed episodes can be published.
      </p>
      <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
        <span>Select:</span>
        <button type="button" className="underline" onClick={() => pick(() => true)}>all {list.length}</button>
        {(['beginner', 'intermediate', 'advanced'] as const).map((l) => (
          <button key={l} type="button" className="underline" onClick={() => pick((e) => e.level === l)}>{l}</button>
        ))}
        <button type="button" className="underline" onClick={() => pick((e) => e.review.status === 'approved' && !e.review.published)}>reviewed, not published</button>
        <button type="button" className="underline" onClick={() => setSelected(new Set())}>none</button>
        <span className="text-stone-500">({ids.length} selected)</span>
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        <label className="flex flex-col text-xs font-bold">
          Action
          <select value={action} onChange={(e) => setAction(e.target.value as ReviewAction)} className="rounded-lg border border-stone-300 px-2 py-1">
            <option value="approve">Record instructor's approval</option>
            <option value="publish">Publish to children (reviewed only)</option>
            <option value="unpublish">Unpublish (hide from children)</option>
            <option value="request_changes">Changes requested (hides it)</option>
            <option value="reset">Back to awaiting review</option>
          </select>
        </label>
        {action === 'approve' && (
          <>
            <label className="flex flex-col text-xs font-bold">
              Reviewer's name
              <input value={reviewedBy} onChange={(e) => setReviewedBy(e.target.value)} maxLength={80} className="rounded-lg border border-stone-300 px-2 py-1" />
            </label>
            <label className="flex flex-col text-xs font-bold md:col-span-2">
              Reviewer's qualification / role
              <input value={qualification} onChange={(e) => setQualification(e.target.value)} maxLength={120} placeholder="e.g. Certified yoga teacher; school PE teacher; karate instructor (dan grade)" className="rounded-lg border border-stone-300 px-2 py-1" />
            </label>
            <label className="flex items-start gap-2 text-xs font-bold md:col-span-2">
              <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-0.5 h-4 w-4" />
              This reviewer checked every step, the safety lines, the modifications and that each episode suits its class.
            </label>
          </>
        )}
        {action === 'request_changes' && (
          <label className="flex flex-col text-xs font-bold md:col-span-2">
            What needs to change
            <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} className="rounded-lg border border-stone-300 px-2 py-1" />
          </label>
        )}
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="mt-2 list-disc pl-5 text-xs font-bold text-rose-700">
          {errors.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      {message && <p role="status" className="mt-2 text-xs font-bold text-emerald-800">{message}</p>}
      <button
        type="button"
        disabled={busy || !ids.length}
        onClick={() => void submit()}
        className="mt-3 rounded-xl bg-sky-700 px-4 py-2 text-sm font-black text-white disabled:opacity-50"
      >
        {busy ? 'Saving…' : `Apply to ${ids.length} episode(s)`}
      </button>
      {ids.length > 50 && <p className="mt-1 text-xs text-stone-600">At most 50 at a time.</p>}
    </div>
  );
};

const EpisodeEditor: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const [detail, setDetail] = useState<ContentDetail | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [lang, setLang] = useState<UiLang>('English');
  const [reviewer, setReviewer] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  // A reviewer must be able to watch the lesson they are asked to approve.
  const [watching, setWatching] = useState(false);
  const [guide, setGuide] = useState<InstructorId>(DEFAULT_INSTRUCTOR);

  const load = useCallback(async () => {
    const d = await schoolExercisesApi.contentDetail(id);
    setDetail(d);
    setDraft(draftFrom(d.episode, d.override));
    // Keep a name already typed; fill it from the stored edit otherwise.
    setReviewer((typed) => typed || d.override?.safetyReviewedBy || '');
  }, [id]);

  useEffect(() => {
    load().catch((e) => setErrors([e instanceof Error ? e.message : 'Could not load.']));
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const readOnly = !detail?.canEdit;
  const run = async (what: 'save' | 'publish' | 'archive') => {
    if (!detail || !draft) return;
    setBusy(true);
    setErrors([]);
    setNotice('');
    try {
      let message: string;
      if (what === 'save') {
        await schoolExercisesApi.saveDraft(id, { ...overrideFrom(detail.episode, draft), safetyReviewedBy: reviewer });
        message = 'Draft saved. Children still see the published (or built-in) text.';
      } else if (what === 'publish') {
        await schoolExercisesApi.saveDraft(id, { ...overrideFrom(detail.episode, draft), safetyReviewedBy: reviewer });
        await schoolExercisesApi.publish(id, reviewer);
        message = 'Published. Children will see it within a minute.';
      } else {
        await schoolExercisesApi.archive(id);
        message = 'Archived. Children see the built-in text again.';
      }
      await load();
      setNotice(message);
    } catch (e) {
      setErrors(e instanceof ApiError && e.errors.length ? e.errors : [e instanceof Error ? e.message : 'Could not save.']);
    } finally {
      setBusy(false);
    }
  };

  const status = detail?.override?.status || 'built_in';
  const textField = (label: string, value: Text, onChange: (t: Text) => void, builtIn?: Text, multiline = false) => (
    <label className="block text-sm">
      <span className="font-bold text-stone-800">{label}</span>
      {builtIn && <span className="block text-xs text-stone-500">Built-in: {builtIn[lang] || builtIn.English}</span>}
      {multiline ? (
        <textarea
          readOnly={readOnly}
          value={value[lang]}
          maxLength={300}
          rows={2}
          lang={lang === 'Telugu' ? 'te' : lang === 'Hindi' ? 'hi' : 'en'}
          onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
        />
      ) : (
        <input
          readOnly={readOnly}
          value={value[lang]}
          maxLength={120}
          lang={lang === 'Telugu' ? 'te' : lang === 'Hindi' ? 'hi' : 'en'}
          onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2"
        />
      )}
    </label>
  );

  const changedCount = useMemo(() => {
    if (!detail || !draft) return 0;
    const o = overrideFrom(detail.episode, draft);
    return (o.title ? 1 : 0) + (o.intro ? 1 : 0) + Object.keys(o.steps || {}).length + (o.extraSafety?.length || 0);
  }, [detail, draft]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-labelledby="ed-title" onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-3xl overflow-y-auto bg-white p-5 text-stone-900 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="ed-title" className="text-xl font-black">
              {detail ? `${detail.episode.title.English}` : 'Loading…'}
            </h2>
            {detail && (
              <p className="text-xs text-stone-500">
                {detail.episode.id} · {detail.episode.level} · {STATUS_LABEL[status as ContentListItem['status']]}
                {detail.override?.version ? ` · v${detail.override.version}` : ''}
                {readOnly && ' · read-only'}
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            {detail && (
              <button
                type="button"
                onClick={() => setWatching(true)}
                className="rounded-xl bg-emerald-600 px-3 py-1 text-sm font-black text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
              >
                ▶ Watch the lesson
              </button>
            )}
            <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 px-3 py-1 text-sm font-bold">
              Close
            </button>
          </div>
        </div>

        {errors.length > 0 && (
          <ul role="alert" className="mt-3 list-disc rounded-xl bg-rose-50 py-2 pl-8 pr-3 text-sm font-bold text-rose-800">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        )}
        {notice && <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">{notice}</p>}

        {detail && draft && (
          <div className="mt-4 space-y-4">
            <div role="tablist" aria-label="Language" className="flex gap-2">
              {UI_LANGS.map((l) => (
                <button key={l} type="button" role="tab" aria-selected={l === lang} onClick={() => setLang(l)} className={`rounded-xl px-3 py-1.5 text-sm font-black ${l === lang ? 'bg-stone-900 text-white' : 'border border-stone-200'}`}>
                  {l}
                </button>
              ))}
            </div>
            {textField('Title', draft.title, (t) => setDraft({ ...draft, title: t }), detail.episode.title)}
            {textField('Introduction', draft.intro, (t) => setDraft({ ...draft, intro: t }), detail.episode.intro, true)}
            <fieldset className="space-y-3 rounded-2xl border border-stone-200 p-3">
              <legend className="px-1 text-sm font-black">Steps (warm-up and cool-down are shared and not edited here)</legend>
              {draft.steps.map((t, i) => (
                <React.Fragment key={i}>
                  {textField(`Step ${i + 1}`, t, (v) => setDraft({ ...draft, steps: draft.steps.map((x, j) => (j === i ? v : x)) }), detail.episode.steps[i].text, true)}
                </React.Fragment>
              ))}
            </fieldset>
            <fieldset className="space-y-3 rounded-2xl border border-stone-200 p-3">
              <legend className="px-1 text-sm font-black">Extra safety lines (added after the built-in ones, which cannot be removed)</legend>
              <ul className="list-disc pl-5 text-xs text-stone-600">
                {detail.episode.safety.map((s, i) => (
                  <li key={i}>{s[lang] || s.English}</li>
                ))}
              </ul>
              {draft.extraSafety.map((t, i) => (
                <div key={i} className="flex gap-2">
                  <div className="flex-1">{textField(`Extra line ${i + 1}`, t, (v) => setDraft({ ...draft, extraSafety: draft.extraSafety.map((x, j) => (j === i ? v : x)) }), undefined, true)}</div>
                  {!readOnly && (
                    <button type="button" onClick={() => setDraft({ ...draft, extraSafety: draft.extraSafety.filter((_, j) => j !== i) })} className="self-end rounded-lg border px-2 py-1 text-xs">
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {!readOnly && draft.extraSafety.length < 5 && (
                <button type="button" onClick={() => setDraft({ ...draft, extraSafety: [...draft.extraSafety, emptyText()] })} className="rounded-lg border px-3 py-1 text-xs font-bold">
                  + Add a safety line
                </button>
              )}
            </fieldset>
            <fieldset className="space-y-2 rounded-2xl border border-stone-200 p-3 text-sm">
              <legend className="px-1 text-sm font-black">Approved media (https links only; empty = the built-in cartoon)</legend>
              <p className="text-xs text-stone-500">Asset id: {detail.episode.media.assetId}. No produced video exists until one is linked here.</p>
              {(
                [
                  ['videoUrl', 'Video (.mp4 / .webm)'],
                  ['lottieUrl', 'Animation (.json / .lottie)'],
                  ['posterUrl', 'Poster picture (.jpg / .png / .webp)'],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="block">
                  <span className="font-bold">{label}</span>
                  <input readOnly={readOnly} type="url" value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} placeholder="https://…" className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2" />
                </label>
              ))}
            </fieldset>

            {!readOnly && (
              <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
                <label className="block text-sm">
                  <span className="font-bold">Safety checked by (needed to publish)</span>
                  <input value={reviewer} maxLength={80} onChange={(e) => setReviewer(e.target.value)} placeholder="Name and role, e.g. PE teacher / yoga instructor" className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2" />
                </label>
                <p className="text-xs text-stone-600">{changedCount} text change(s) from the built-in episode.</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={() => void run('save')} className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-black disabled:opacity-50">
                    Save draft
                  </button>
                  <button type="button" disabled={busy || reviewer.trim().length < 3} onClick={() => void run('publish')} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white disabled:opacity-50">
                    Publish
                  </button>
                  {detail.override && status !== 'archived' && (
                    <button type="button" disabled={busy} onClick={() => void run('archive')} className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-black text-rose-700 disabled:opacity-50">
                      Archive edit
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-stone-200 p-3">
              <h3 className="text-sm font-black">Change history</h3>
              {detail.audit.length === 0 ? (
                <p className="text-xs text-stone-500">No changes yet.</p>
              ) : (
                <ul className="mt-1 space-y-1 text-xs text-stone-700">
                  {detail.audit.map((a, i) => (
                    <li key={i}>
                      {new Date(a.at).toLocaleString()} · {a.action.replace('_', ' ')} · v{a.version} · {a.byName}
                      {a.safetyReviewedBy ? ` · safety checked by ${a.safetyReviewedBy}` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
              {watching && detail && (
          <div role="dialog" aria-modal="true" aria-label="Lesson preview" className="fixed inset-0 z-[60] overflow-y-auto bg-white">
            <Suspense fallback={<p role="status" className="p-10 text-center font-bold text-stone-500">Loading the lesson…</p>}>
              <EpisodePlayer
                preview
                episode={detail.preview}
                instructor={guide}
                lang={lang}
                saved={null}
                nextEpisode={null}
                onSaved={() => undefined}
                onClose={() => setWatching(false)}
                onNext={() => setWatching(false)}
                onInstructor={setGuide}
              />
            </Suspense>
          </div>
        )}
      </aside>
    </div>
  );
};

export default ExerciseContentPanel;
