// Drawing and Painting studios: the CanvasBoard plus saving, download and print.
import React, { useRef } from 'react';
import type { Student } from '../../types';
import { newCanvasDoc, type CanvasDoc } from '../../data/creative/canvasDoc';
import { KIND_INFO } from '../../data/creative/projects';
import { ct } from '../../data/creative/strings';
import { tx, type UiLang } from '../../data/creative/types';
import { CanvasBoard } from './CanvasBoard';
import { canvasThumb, docToPng, downloadDataUrl } from './canvasRender';
import { EditorShell, printImage } from './EditorShell';
import { useProject } from './useProject';

const CATEGORIES = ['nature', 'animals', 'people', 'places', 'space', 'imagination', 'festivals', 'other'];
const CAT_NAMES: Record<string, [string, string, string]> = {
  nature: ['Nature', 'ప్రకృతి', 'प्रकृति'], animals: ['Animals', 'జంతువులు', 'जानवर'], people: ['People', 'మనుషులు', 'लोग'], places: ['Places', 'ప్రదేశాలు', 'जगहें'],
  space: ['Space', 'అంతరిక్షం', 'अंतरिक्ष'], imagination: ['Imagination', 'ఊహ', 'कल्पना'], festivals: ['Festivals', 'పండుగలు', 'त्योहार'], other: ['Other', 'ఇతర', 'अन्य'],
};
export const artCategories = (lang: UiLang) => CATEGORIES.map((id) => ({ id, label: CAT_NAMES[id][lang === 'Telugu' ? 1 : lang === 'Hindi' ? 2 : 0] }));

const DrawingEditor: React.FC<{ student: Student; lang: UiLang; kind: 'drawing' | 'painting'; projectId: string | null; challengeId?: string | null; onBack: () => void; onSaved?: (id: string) => void; onStudentChanged?: () => void }> = ({ student, lang, kind, projectId, challengeId, onBack, onSaved, onStudentChanged }) => {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const p = useProject<CanvasDoc>({ student, kind, projectId, challengeId, makeDoc: () => newCanvasDoc('#ffffff'), onStudentChanged });
  const name = p.title || `${tx(KIND_INFO[kind].name, lang)}`;
  const save = async (finish: boolean) => {
    const thumb = canvas.current ? canvasThumb(canvas.current) : null;
    const r = await p.save(finish, thumb);
    if (r) onSaved?.(r.project.id);
  };
  if (p.state === 'missing') return <div className="p-8 text-center text-lg font-bold text-slate-600">{ct(lang, 'loadFailed')} <button onClick={onBack} className="ml-2 underline">{ct(lang, 'back')}</button></div>;
  return (
    <EditorShell lang={lang} kindLabel={tx(KIND_INFO[kind].name, lang)} emoji={KIND_INFO[kind].emoji} title={p.title} onTitle={p.setTitle}
      categories={artCategories(lang)} category={p.category} onCategory={p.setCategory} state={p.state} message={p.message}
      starsAdded={p.starsAdded} onStarsSeen={p.clearStars} onBack={onBack} onSave={() => save(false)} onFinish={() => save(true)} onReload={p.reloadFromServer}
      onDownload={() => downloadDataUrl(docToPng(p.doc, 2), `${name}.png`)} onPrint={() => printImage(docToPng(p.doc, 1.5), name)}>
      {p.state === 'loading' ? <div className="p-10 text-center text-slate-500">{ct(lang, 'loading')}</div>
        : <CanvasBoard lang={lang} doc={p.doc} onChange={p.setDoc} painting={kind === 'painting'} canvasRef={canvas} />}
    </EditorShell>
  );
};
export default DrawingEditor;
