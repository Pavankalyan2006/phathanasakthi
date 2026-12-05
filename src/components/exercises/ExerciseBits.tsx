import React from 'react';
import { ProgressStatus } from '../../data/exercises/types';
import { et } from '../../data/exercises/exerciseStrings';
import { UiLang } from '../../data/uiStrings';

const STATUS_ICON: Record<ProgressStatus, string> = {
  not_started: '○',
  in_progress: '◐',
  viewed: '👀',
  practice_completed: '✔',
  teacher_verified: '✅',
};

const STATUS_STYLE: Record<ProgressStatus, string> = {
  not_started: 'bg-stone-100 text-stone-600',
  in_progress: 'bg-sky-100 text-sky-800',
  viewed: 'bg-violet-100 text-violet-800',
  practice_completed: 'bg-emerald-100 text-emerald-800',
  teacher_verified: 'bg-emerald-600 text-white',
};

/** Status as an icon AND a word (never colour alone). */
export const StatusChip: React.FC<{ status: ProgressStatus; lang: UiLang }> = ({ status, lang }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[status]}`}>
    <span aria-hidden="true">{STATUS_ICON[status]}</span>
    {et(lang, `status_${status}` as any)}
  </span>
);
