// The frame around every Creative Studio editor: back, title, category, save state, Save draft,
// Finish, Download, Print, and the messages a save can bring back (stars, conflict, offline).
import React from 'react';
import { ArrowLeft, Check, CloudOff, Download, Printer, Save, Sparkles } from 'lucide-react';
import { ct } from '../../data/creative/strings';
import type { UiLang } from '../../data/creative/types';
import type { SaveState } from './useProject';
import { printHtml } from '../../services/printWorkbook';

export function printImage(dataUrl: string, title: string) {
  const safe = title.replace(/[<>&"]/g, '');
  printHtml(`<!doctype html><html><head><meta charset="utf-8"><title>${safe}</title><style>@page{margin:12mm}body{margin:0;font-family:sans-serif;text-align:center}img{max-width:100%;max-height:92vh}</style></head><body><h3>${safe}</h3><img src="${dataUrl}" alt=""></body></html>`);
}

export const EditorShell: React.FC<{
  lang: UiLang; kindLabel: string; emoji: string; title: string; onTitle: (t: string) => void;
  categories?: { id: string; label: string }[]; category?: string; onCategory?: (c: string) => void;
  state: SaveState; message: string; starsAdded: number; onStarsSeen: () => void;
  onBack: () => void; onSave: () => void; onFinish: () => void; onDownload?: () => void; onPrint?: () => void;
  onReload?: () => void; toolbar?: React.ReactNode; children: React.ReactNode;
}> = (p) => {
  const L = p.lang;
  const busy = p.state === 'saving' || p.state === 'loading';
  const stateText = p.state === 'saving' ? ct(L, 'saving') : p.state === 'saved' ? ct(L, 'saved') : p.state === 'local' ? ct(L, 'savedLocal') : p.state === 'error' ? ct(L, 'saveFailed') : p.state === 'loading' ? ct(L, 'loading') : '';
  const back = () => { if ((p.state === 'dirty' || p.state === 'error' || p.state === 'local') && !window.confirm(ct(L, 'unsaved'))) return; p.onBack(); };
  return (
    <div className="flex min-h-[calc(100vh-2rem)] flex-col gap-3 p-3 sm:p-5" data-testid="creative-editor">
      <header className="flex flex-wrap items-center gap-2 rounded-3xl border-2 border-violet-100 bg-white p-3 shadow-sm">
        <button onClick={back} className="flex h-11 items-center gap-1 rounded-2xl bg-violet-50 px-3 font-bold text-violet-700 hover:bg-violet-100" aria-label={ct(L, 'back')}>
          <ArrowLeft size={18} /> <span className="hidden sm:inline">{ct(L, 'back')}</span>
        </button>
        <span aria-hidden className="text-2xl">{p.emoji}</span>
        <label className="flex min-w-[10rem] flex-1 items-center gap-2">
          <span className="sr-only">{ct(L, 'titleLabel')}</span>
          <input value={p.title} onChange={(e) => p.onTitle(e.target.value)} maxLength={80} placeholder={`${p.kindLabel} · ${ct(L, 'untitled')}`}
            className="h-11 w-full rounded-2xl border-2 border-slate-200 px-3 font-semibold focus:border-violet-400 focus:outline-none" data-testid="project-title" />
        </label>
        {p.categories && (
          <label className="flex items-center gap-1 text-sm font-semibold text-slate-600">
            <span className="sr-only">{ct(L, 'category')}</span>
            <select value={p.category} onChange={(e) => p.onCategory?.(e.target.value)} className="h-11 rounded-2xl border-2 border-slate-200 bg-white px-2" aria-label={ct(L, 'category')}>
              <option value="">{ct(L, 'category')}…</option>
              {p.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {p.onDownload && <button onClick={p.onDownload} className="flex h-11 items-center gap-1 rounded-2xl bg-slate-100 px-3 font-bold text-slate-700 hover:bg-slate-200" title={ct(L, 'export')}><Download size={18} /><span className="hidden lg:inline">{ct(L, 'export')}</span></button>}
          {p.onPrint && <button onClick={p.onPrint} className="flex h-11 items-center gap-1 rounded-2xl bg-slate-100 px-3 font-bold text-slate-700 hover:bg-slate-200" title={ct(L, 'print')}><Printer size={18} /><span className="hidden lg:inline">{ct(L, 'print')}</span></button>}
          <button onClick={p.onSave} disabled={busy} className="flex h-11 items-center gap-1 rounded-2xl bg-violet-100 px-3 font-bold text-violet-800 hover:bg-violet-200 disabled:opacity-50" data-testid="save-draft"><Save size={18} />{ct(L, 'save')}</button>
          <button onClick={p.onFinish} disabled={busy} className="btn-3d flex h-11 items-center gap-1 rounded-2xl bg-violet-600 px-4 font-bold text-white hover:bg-violet-700 disabled:opacity-50" data-testid="finish"><Check size={18} />{ct(L, 'finish')}</button>
        </div>
      </header>
      <div role="status" aria-live="polite" className="min-h-[1.25rem] px-2 text-sm font-semibold" data-testid="save-state">
        {stateText && <span className={p.state === 'error' ? 'text-rose-600' : p.state === 'local' ? 'text-amber-700' : 'text-slate-500'}>{p.state === 'local' && <CloudOff size={14} className="mr-1 inline" />}{stateText} {p.state === 'error' && p.message ? `(${p.message})` : ''}</span>}
        {p.message === 'restored' && p.state === 'dirty' && <span className="text-amber-700">↺ {L === 'Telugu' ? 'ఈ పరికరంలో సేవ్ చేయని పని తిరిగి తెచ్చాం.' : L === 'Hindi' ? 'इस डिवाइस पर बिना सेव किया काम वापस लाया गया।' : 'Unsaved work from this device was brought back.'}</span>}
        {p.message === 'notMeaningful' && <span className="ml-2 text-amber-700">{L === 'Telugu' ? 'డ్రాఫ్ట్‌గా సేవ్ అయింది — పూర్తి చేయడానికి ఇంకొంచెం జోడించు.' : L === 'Hindi' ? 'ड्राफ़्ट के रूप में सेव हुआ — पूरा करने के लिए थोड़ा और जोड़ो।' : 'Saved as a draft — add a little more to finish it.'}</span>}
      </div>
      {p.state === 'conflict' && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3 text-amber-900" role="alert">
          <span className="flex-1 font-semibold">{p.message}</span>
          {p.onReload && <button onClick={p.onReload} className="rounded-xl bg-amber-600 px-3 py-2 font-bold text-white">{ct(L, 'retry')}</button>}
        </div>
      )}
      {p.starsAdded > 0 && (
        <button onClick={p.onStarsSeen} className="flex items-center justify-center gap-2 rounded-2xl bg-amber-100 p-3 text-lg font-black text-amber-800" data-testid="stars-toast">
          <Sparkles /> {ct(L, 'starsAdded', { n: p.starsAdded })} ⭐
        </button>
      )}
      {p.toolbar}
      <div className="flex-1">{p.children}</div>
    </div>
  );
};
