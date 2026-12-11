// Small shared pieces of the Diary: the notebook icon, category icons/colours, status pills.
import React from 'react';
import { BookOpen, CalendarDays, ClipboardList, FileText, FlaskConical, GraduationCap, Megaphone, PartyPopper, Pencil, Sun, TriangleAlert } from 'lucide-react';
import type { UiLang } from '../../data/uiStrings';
import { ds } from '../../data/diary';
import type { SchoolCategory, TaskStatus } from '../../data/diary';

/** A notebook with a ribbon and a pencil: the Diary's own icon. */
export const DiaryIcon: React.FC<{ className?: string }> = ({ className = 'h-10 w-10' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden focusable="false">
    <rect x="9" y="5" width="28" height="38" rx="4" fill="#f59e0b" />
    <rect x="13" y="5" width="24" height="38" rx="3" fill="#fde68a" />
    <rect x="9" y="5" width="6" height="38" rx="3" fill="#d97706" />
    {[12, 20, 28, 36].map((y) => (
      <circle key={y} cx="12" cy={y} r="1.6" fill="#fff7ed" />
    ))}
    <path d="M18 14h14M18 20h14M18 26h10" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
    <path d="M30 5v10l2.5-2 2.5 2V5" fill="#e11d48" />
    <g transform="rotate(35 36 34)">
      <rect x="33" y="22" width="5" height="18" rx="1" fill="#6366f1" />
      <path d="M33 40l2.5 4 2.5-4z" fill="#fcd34d" />
      <rect x="33" y="22" width="5" height="3" fill="#f472b6" />
    </g>
  </svg>
);

const ICONS: Record<SchoolCategory, React.ElementType> = {
  homework: Pencil,
  classwork: ClipboardList,
  assignment: FileText,
  project: FlaskConical,
  reading: BookOpen,
  announcement: Megaphone,
  exam: GraduationCap,
  event: PartyPopper,
  holiday: Sun,
  notice: TriangleAlert,
};
export const CategoryIcon: React.FC<{ category: SchoolCategory; className?: string }> = ({ category, className = 'h-5 w-5' }) => {
  const Icon = ICONS[category] || CalendarDays;
  return <Icon className={className} aria-hidden />;
};

const TONES: Record<SchoolCategory, string> = {
  homework: 'bg-indigo-100 text-indigo-700',
  classwork: 'bg-sky-100 text-sky-700',
  assignment: 'bg-violet-100 text-violet-700',
  project: 'bg-fuchsia-100 text-fuchsia-700',
  reading: 'bg-teal-100 text-teal-700',
  announcement: 'bg-amber-100 text-amber-800',
  exam: 'bg-rose-100 text-rose-700',
  event: 'bg-emerald-100 text-emerald-700',
  holiday: 'bg-lime-100 text-lime-800',
  notice: 'bg-orange-100 text-orange-800',
};
export const categoryTone = (c: SchoolCategory) => TONES[c] || 'bg-stone-100 text-stone-700';

const STATUS_TONES: Record<TaskStatus, string> = {
  info: 'bg-stone-100 text-stone-700',
  pending: 'bg-amber-100 text-amber-800',
  in_progress: 'bg-sky-100 text-sky-800',
  submitted: 'bg-indigo-100 text-indigo-800',
  late: 'bg-orange-100 text-orange-800',
  returned: 'bg-rose-100 text-rose-800',
  resubmitted: 'bg-violet-100 text-violet-800',
  completed: 'bg-emerald-100 text-emerald-800',
  overdue: 'bg-rose-100 text-rose-800',
};
/** A task's state as text plus colour (never colour alone). */
export const StatusPill: React.FC<{ lang: UiLang; status: TaskStatus }> = ({ lang, status }) => (
  <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-black ${STATUS_TONES[status]}`} data-status={status}>
    {ds(lang, `st_${status}`)}
  </span>
);
