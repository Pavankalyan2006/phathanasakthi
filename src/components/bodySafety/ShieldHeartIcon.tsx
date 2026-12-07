import React from 'react';
import type { Student } from '../../types';
import { uiLangOf } from '../../services/kidPrefs';
import { bs } from '../../data/bodySafety/strings';

/** A shield with a heart, in soft pink and purple. */
export const ShieldHeartIcon: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="bs-shield-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f9a8d4" />
        <stop offset="1" stopColor="#a78bfa" />
      </linearGradient>
    </defs>
    <path d="M24 3 L41 9 V22 C41 33 33.5 41 24 45 C14.5 41 7 33 7 22 V9 Z" fill="url(#bs-shield-grad)" stroke="#7e22ce" strokeWidth="2" strokeLinejoin="round" />
    <path d="M24 34 C17 29 14 25.5 14 21.5 C14 18.6 16.2 16.5 18.9 16.5 C21 16.5 22.7 17.7 24 19.5 C25.3 17.7 27 16.5 29.1 16.5 C31.8 16.5 34 18.6 34 21.5 C34 25.5 31 29 24 34 Z" fill="#ffffff" />
  </svg>
);

/**
 * The dashboard button beside ⭐ and 🔥. Shown only for a girl's profile (set
 * by the teacher in the class list), never guessed from a name. Other modules
 * are not affected.
 */
export const BodySafetyButton: React.FC<{ student: Student; variant: 'easy' | 'dark'; onOpen: () => void; id?: string }> = ({ student, variant, onOpen, id }) => {
  if (student.gender !== 'girl') return null;
  const lang = uiLangOf(student);
  const label = bs(lang, 'tooltip');
  const cls =
    variant === 'easy'
      ? 'flex shrink-0 flex-col items-center rounded-2xl bg-white px-2.5 py-1.5 shadow ring-1 ring-violet-200 active:scale-95'
      : 'flex shrink-0 items-center gap-1.5 rounded-2xl border border-pink-300/60 bg-pink-400/10 px-3 py-1.5 text-xs font-black text-pink-100 hover:bg-pink-400/20';
  return (
    <button type="button" id={id ?? (variant === 'easy' ? 'easy-body-safety' : 'btn-body-safety')} title={label} aria-label={label} onClick={onOpen} className={`bs-dashboard-icon ${cls}`}>
      <ShieldHeartIcon className={variant === 'easy' ? 'h-7 w-7' : 'h-5 w-5'} />
      {variant === 'easy' ? <span className="sr-only">{label}</span> : <span>{label}</span>}
    </button>
  );
};
