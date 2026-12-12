// Story Studio and Poetry Studio. The child's words are never rewritten: ideas are optional
// hints shown beside the editor (the server gets only the kind and the topic words typed into
// the idea box, never the writing), and nothing is ever inserted into the text automatically.
import React, { useState } from 'react';
import { Eye, Lightbulb, Pencil, Plus, Trash2, Volume2 } from 'lucide-react';
import type { Student } from '../../types';
import { KIND_INFO } from '../../data/creative/projects';
import { ct } from '../../data/creative/strings';
import { bandOf, classNumOf, tx, type UiLang } from '../../data/creative/types';
import { countChars, countWords, newPoem, newStory, POEM_CATEGORIES, POEM_EXAMPLES, POEM_PROMPTS, poemText, readingMinutes, STORY_CATEGORIES, STORY_PROMPTS, storyText, type PoemDoc, type StoryDoc } from '../../data/creative/writing';
import { creativeApi } from '../../services/creativeApi';
import { kidSpeech } from '../../services/speechSynthesis';
import { printHtml } from '../../services/printWorkbook';
import { EditorShell } from './EditorShell';
import { svgThumb } from './canvasRender';
import { useProject } from './useProject';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
function textThumbSvg(title: string, body: string, emoji: string): string {
  const lines = body.split(/\n/).flatMap((l) => l.match(/.{1,34}(\s|$)/g) || ['']).slice(0, 8);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#fffaf0"/><text x="20" y="44" font-size="28">${emoji}</text>` +
    `<text x="60" y="44" font-family="sans-serif" font-weight="700" font-size="22" fill="#4c1d95">${esc(title.slice(0, 26))}</text>` +
    lines.map((l, i) => `<text x="20" y="${84 + i * 26}" font-family="sans-serif" font-size="17" fill="#334155">${esc(l.trim())}</text>`).join('') + '</svg>';
}

const WritingEditor: React.FC<{ student: Student; lang: UiLang; kind: 'story' | 'poem'; projectId: string | null; challengeId?: string | null; onBack: () => void; onSaved?: (id: string) => void; onStudentChanged?: () => void }> = ({ student, lang, kind, projectId, challengeId, onBack, onSaved, onStudentChanged }) => {
  const L = lang;
  const isStory = kind === 'story';
  const p = useProject<StoryDoc | PoemDoc>({ student, kind, projectId, challengeId, makeDoc: () => (isStory ? newStory() : newPoem()), onStudentChanged });
  const [preview, setPreview] = useState(false);
  const [topic, setTopic] = useState('');
  const [ideas, setIdeas] = useState<string[] | null>(null);
  const [ideasBusy, setIdeasBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const band = bandOf(classNumOf(student.grade) || 1);
  const parts: string[] = isStory ? (p.doc as StoryDoc).paragraphs || [''] : (p.doc as PoemDoc).lines || [''];
  const text = isStory ? storyText(p.doc as StoryDoc) : poemText(p.doc as PoemDoc);
  const words = countWords(text);
  const setParts = (next: string[]) => p.setDoc(isStory ? { v: 1, paragraphs: next } : { v: 1, lines: next });
  const cats = (isStory ? STORY_CATEGORIES : POEM_CATEGORIES).map((c) => ({ id: c.id, label: tx(c.name, L) }));
  const prompts = (isStory ? STORY_PROMPTS : POEM_PROMPTS)[band];
  const title = p.title || tx(KIND_INFO[kind].name, L);

  const save = async (finish: boolean) => {
    let thumb: string | null = null;
    try { thumb = await svgThumb(textThumbSvg(title, text, KIND_INFO[kind].emoji), 400, 300); } catch { /* preview is optional */ }
    const r = await p.save(finish, thumb);
    if (r) onSaved?.(r.project.id);
  };
  const askIdeas = async () => {
    setIdeasBusy(true);
    try { setIdeas((await creativeApi.ideas(kind, topic, L)).ideas); } catch { setIdeas([]); } finally { setIdeasBusy(false); }
  };
  const readAloud = () => {
    if (speaking) { kidSpeech.stop(); setSpeaking(false); return; }
    if (!text.trim()) return;
    setSpeaking(true);
    kidSpeech.speakText(`${title}. ${text}`, L, { onEnd: () => setSpeaking(false), onError: () => setSpeaking(false) });
  };
  const doPrint = () => printHtml(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{margin:16mm}body{font-family:"Noto Sans Telugu","Noto Sans Devanagari",sans-serif;font-size:14pt;line-height:1.7}h1{font-size:20pt}p{margin:0 0 ${isStory ? '1em' : '0.2em'}}</style></head><body><h1>${esc(title)}</h1><div>${esc(student.name)} · ${esc(String(student.grade))}</div><hr>${parts.map((x) => `<p>${esc(x) || '&nbsp;'}</p>`).join('')}</body></html>`);
  const download = () => {
    const blob = new Blob([`${title}\n\n${text}\n`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${title.replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').slice(0, 60) || kind}.txt`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  if (p.state === 'missing') return <div className="p-8 text-center text-lg font-bold text-slate-600">{ct(L, 'loadFailed')} <button onClick={onBack} className="ml-2 underline">{ct(L, 'back')}</button></div>;
  return (
    <EditorShell lang={L} kindLabel={tx(KIND_INFO[kind].name, L)} emoji={KIND_INFO[kind].emoji} title={p.title} onTitle={p.setTitle} categories={cats} category={p.category} onCategory={p.setCategory}
      state={p.state} message={p.message} starsAdded={p.starsAdded} onStarsSeen={p.clearStars} onBack={onBack} onSave={() => save(false)} onFinish={() => save(true)} onReload={p.reloadFromServer}
      onDownload={download} onPrint={doPrint}>
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <section className="rounded-3xl border-2 border-amber-100 bg-[#fffdf7] p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button onClick={() => setPreview(!preview)} className="flex h-10 items-center gap-1 rounded-xl bg-white px-3 font-bold text-slate-700 shadow-sm" data-testid="toggle-preview">{preview ? <><Pencil size={16} />{ct(L, 'edit')}</> : <><Eye size={16} />{ct(L, 'preview')}</>}</button>
            <button onClick={readAloud} className="flex h-10 items-center gap-1 rounded-xl bg-white px-3 font-bold text-slate-700 shadow-sm" aria-pressed={speaking}>{speaking ? <span aria-hidden>■</span> : <Volume2 size={16} />}<span className="sr-only">{speaking ? 'Stop' : 'Listen'}</span></button>
            <span className="ml-auto text-sm font-semibold text-slate-500" data-testid="word-count">{words} {ct(L, 'words')} · {countChars(text)} {ct(L, 'chars')}{isStory ? ` · ${readingMinutes(words)} ${ct(L, 'readTime')}` : ` · ${parts.filter((x) => x.trim()).length} ✎`}</span>
          </div>
          {preview ? (
            <article className={`prose max-w-none whitespace-pre-wrap text-lg leading-relaxed ${isStory ? '' : 'text-center'}`} data-testid="writing-preview">
              <h2 className="text-2xl font-black text-violet-900">{title}</h2>
              {parts.map((x, i) => <p key={i} className={isStory ? 'mb-4' : 'mb-1'}>{x || ' '}</p>)}
            </article>
          ) : (
            <div className="flex flex-col gap-2">
              {parts.map((x, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="mt-3 w-6 text-right text-xs font-bold text-slate-400">{i + 1}</span>
                  {isStory ? (
                    <textarea value={x} onChange={(e) => { const n = [...parts]; n[i] = e.target.value; setParts(n); }} rows={Math.max(3, Math.ceil(x.length / 70))}
                      className="min-h-[5rem] flex-1 resize-y rounded-2xl border-2 border-slate-200 bg-white p-3 text-lg leading-relaxed focus:border-violet-400 focus:outline-none" aria-label={`¶ ${i + 1}`} data-testid={`para-${i}`} spellCheck lang={L === 'Telugu' ? 'te' : L === 'Hindi' ? 'hi' : 'en'} />
                  ) : (
                    <input value={x} maxLength={300} onChange={(e) => { const n = [...parts]; n[i] = e.target.value; setParts(n); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const n = [...parts]; n.splice(i + 1, 0, ''); setParts(n); } }}
                      className="h-12 flex-1 rounded-2xl border-2 border-slate-200 bg-white px-3 text-lg focus:border-violet-400 focus:outline-none" aria-label={`✎ ${i + 1}`} data-testid={`line-${i}`} />
                  )}
                  {parts.length > 1 && <button onClick={() => { if (x.trim() && !window.confirm(ct(L, 'deleteConfirm', { title: x.slice(0, 30) }))) return; setParts(parts.filter((_, j) => j !== i)); }} className="mt-2 rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={ct(L, 'delete')}><Trash2 size={18} /></button>}
                </div>
              ))}
              <button onClick={() => setParts([...parts, ''])} className="ml-8 flex h-11 w-fit items-center gap-1 rounded-2xl bg-violet-100 px-4 font-bold text-violet-800" data-testid="add-part"><Plus size={18} />{ct(L, isStory ? 'addParagraph' : 'addLine')}</button>
            </div>
          )}
        </section>
        <aside className="flex flex-col gap-3">
          <div className="rounded-3xl bg-violet-50 p-4">
            <h3 className="mb-2 font-black text-violet-900">💡 {ct(L, 'prompts')}</h3>
            <ul className="space-y-2 text-sm text-slate-700">{prompts.map((pr, i) => <li key={i} className="rounded-xl bg-white p-2">{tx(pr, L)}</li>)}</ul>
          </div>
          {!isStory && (
            <details className="rounded-3xl bg-amber-50 p-4">
              <summary className="cursor-pointer font-black text-amber-900">{ct(L, 'example')}</summary>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-slate-700">{tx(POEM_EXAMPLES[0], L)}</pre>
            </details>
          )}
          <div className="rounded-3xl bg-sky-50 p-4">
            <h3 className="mb-1 flex items-center gap-1 font-black text-sky-900"><Lightbulb size={18} />{ct(L, 'askIdeas')}</h3>
            <p className="mb-2 text-xs text-slate-600">{ct(L, 'ideasNote')}</p>
            <div className="flex gap-2">
              <input value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={60} placeholder={ct(L, 'topic')} className="h-10 min-w-0 flex-1 rounded-xl border-2 border-sky-200 px-2" aria-label={ct(L, 'topic')} data-testid="idea-topic" />
              <button onClick={askIdeas} disabled={ideasBusy} className="rounded-xl bg-sky-600 px-3 font-bold text-white disabled:opacity-50" data-testid="get-ideas">{ideasBusy ? '…' : ct(L, 'getIdeas')}</button>
            </div>
            {ideas && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700" data-testid="ideas">{ideas.map((x, i) => <li key={i}>{x}</li>)}</ul>}
          </div>
        </aside>
      </div>
    </EditorShell>
  );
};
export default WritingEditor;
