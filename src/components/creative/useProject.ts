// One save logic for every Creative Studio editor:
//  - every change is written to the device straight away (localDrafts), so nothing is lost;
//  - "Save draft" / "Finish" send it to the server, which checks it and the version;
//  - a project opened on two devices answers 409 instead of silently overwriting;
//  - stars come back from the server only (finishing real work, once per project).
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Student } from '../../types';
import { creativeApi, localDrafts, type SaveResult } from '../../services/creativeApi';
import { offlineStorage } from '../../services/offlineStorage';
import { STUDENT_UPDATED_EVENT } from '../../services/progressSync';
import type { ProjectKind } from '../../data/creative/types';

export type SaveState = 'loading' | 'idle' | 'dirty' | 'saving' | 'saved' | 'local' | 'error' | 'conflict' | 'missing';

export function useProject<D>(opts: { student: Student; kind: ProjectKind; projectId: string | null; makeDoc: () => D; challengeId?: string | null; onStudentChanged?: () => void }) {
  const { student, kind, onStudentChanged } = opts;
  const [projectId, setProjectId] = useState<string | null>(opts.projectId);
  const [doc, setDocState] = useState<D>(() => opts.makeDoc());
  const [title, setTitleState] = useState('');
  const [category, setCategoryState] = useState('');
  const [state, setState] = useState<SaveState>(opts.projectId ? 'loading' : 'idle');
  const [message, setMessage] = useState('');
  const [starsAdded, setStarsAdded] = useState(0);
  const [status, setStatus] = useState<'draft' | 'finished'>('draft');
  const version = useRef(0);
  const draftKey = useRef(opts.projectId || `new-${kind}-${Date.now().toString(36)}`);
  const challengeId = useRef(opts.challengeId || null);
  const createdId = useRef<string | null>(null);
  const latest = useRef({ doc, title, category });
  latest.current = { doc, title, category };

  const keepLocal = useCallback(() => {
    const { doc: d, title: t, category: c } = latest.current;
    localDrafts.put(student.id, { key: draftKey.current, projectId, kind, title: t, category: c, doc: d, version: version.current, savedAt: Date.now(), challengeId: challengeId.current });
  }, [student.id, projectId, kind]);

  // load: server copy, unless this device holds newer unsaved work
  useEffect(() => {
    let off = false;
    if (opts.projectId && opts.projectId === createdId.current) return; // just created here: already up to date
    if (!opts.projectId) {
      const unfinished = localDrafts.list(student.id).find((d) => !d.projectId && d.kind === kind && Date.now() - d.savedAt < 3 * 86_400_000);
      if (unfinished) {
        draftKey.current = unfinished.key;
        setDocState(unfinished.doc as D); setTitleState(unfinished.title); setCategoryState(unfinished.category);
        challengeId.current = unfinished.challengeId || challengeId.current;
        setState('dirty');
        setMessage('restored');
      }
      return;
    }
    creativeApi.get(opts.projectId).then(({ project }) => {
      if (off) return;
      version.current = project.version || 1;
      const local = localDrafts.get(student.id, opts.projectId!);
      const useLocal = local && local.savedAt > Date.parse(project.updatedAt) && local.version === version.current;
      setDocState((useLocal ? local!.doc : project.doc) as D);
      setTitleState(useLocal ? local!.title : project.title);
      setCategoryState(useLocal ? local!.category : project.category);
      setStatus(project.status);
      challengeId.current = project.challengeId;
      setState(useLocal ? 'dirty' : 'idle');
      if (useLocal) setMessage('restored');
    }).catch((e) => {
      if (off) return;
      const local = localDrafts.get(student.id, opts.projectId!);
      if (e?.status === 404) { setState('missing'); return; }
      if (local) { setDocState(local.doc as D); setTitleState(local.title); setCategoryState(local.category); version.current = local.version; setState('dirty'); setMessage('offline'); }
      else { setState('error'); setMessage(e?.message || ''); }
    });
    return () => { off = true; };
  }, [opts.projectId, student.id, kind]);

  const touch = () => setState((s) => (s === 'loading' || s === 'missing' ? s : 'dirty'));
  const setDoc = useCallback((next: D | ((d: D) => D)) => { setDocState(next as any); touch(); }, []);
  const setTitle = (t: string) => { setTitleState(t); touch(); };
  const setCategory = (c: string) => { setCategoryState(c); touch(); };

  // write to the device shortly after every change
  useEffect(() => {
    if (state !== 'dirty') return;
    const t = window.setTimeout(keepLocal, 400);
    return () => window.clearTimeout(t);
  }, [doc, title, category, state, keepLocal]);

  // warn before closing the tab with unsaved work (the device copy is kept anyway)
  useEffect(() => {
    if (state !== 'dirty' && state !== 'error' && state !== 'local') return;
    const h = (e: BeforeUnloadEvent) => { keepLocal(); e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [state, keepLocal]);

  const save = useCallback(async (finish: boolean, thumb?: string | null): Promise<SaveResult | null> => {
    keepLocal();
    setState('saving'); setMessage('');
    const { doc: d, title: t, category: c } = latest.current;
    try {
      const body = { kind, title: t, category: c, doc: d, thumb: thumb ?? undefined, status: finish ? 'finished' as const : status === 'finished' ? 'finished' as const : 'draft' as const, challengeId: challengeId.current };
      const r = projectId ? await creativeApi.update(projectId, { ...body, baseVersion: version.current }) : await creativeApi.create(body);
      version.current = r.version;
      localDrafts.drop(student.id, draftKey.current);
      if (!projectId) { createdId.current = r.project.id; draftKey.current = r.project.id; setProjectId(r.project.id); }
      setStatus(r.project.status);
      setState('saved');
      if (r.notMeaningful) setMessage('notMeaningful');
      if (r.stars > 0) {
        setStarsAdded(r.stars);
        offlineStorage.updateCurrentStudent({ stars: r.totalStars ?? (student.stars || 0) + r.stars });
        window.dispatchEvent(new CustomEvent(STUDENT_UPDATED_EVENT));
        onStudentChanged?.();
      }
      return r;
    } catch (e: any) {
      if (e?.status === 409) { setState('conflict'); setMessage(e.message); }
      else if (e?.status === 0) { setState('local'); }
      else { setState('error'); setMessage(e?.message || ''); }
      return null;
    }
  }, [kind, projectId, status, student.id, student.stars, keepLocal, onStudentChanged]);

  /** Drop this device's copy and load the server's newest one (after a conflict). */
  const reloadFromServer = useCallback(async () => {
    if (!projectId) return;
    localDrafts.drop(student.id, draftKey.current);
    const { project } = await creativeApi.get(projectId);
    version.current = project.version || 1;
    setDocState(project.doc as D); setTitleState(project.title); setCategoryState(project.category); setStatus(project.status);
    setState('idle'); setMessage('');
  }, [projectId, student.id]);

  /** Start again from an empty project (keeps nothing of the device copy). */
  const discardLocal = useCallback(() => { localDrafts.drop(student.id, draftKey.current); }, [student.id]);

  return { projectId, doc, setDoc, title, setTitle, category, setCategory, state, message, save, starsAdded, clearStars: () => setStarsAdded(0), status, reloadFromServer, discardLocal, dirty: state === 'dirty' || state === 'error' || state === 'local' };
}
