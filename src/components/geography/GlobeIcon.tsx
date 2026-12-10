import React from 'react';
import type { Student } from '../../types';
import { uiLangOf } from '../../services/kidPrefs';
import { gs } from '../../data/geography/strings';

/** A small globe: blue sea, green land, a ring of latitude. */
export const GlobeIcon: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="geo-icon-sea" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#7dd3fc" />
        <stop offset="1" stopColor="#1d4ed8" />
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="19" fill="url(#geo-icon-sea)" stroke="#1e3a8a" strokeWidth="2" />
    <path d="M14 15c3-2 6-1 7 1s-1 4 1 6 5 1 5 4-3 3-4 6-3 3-4 1-1-4-3-5-4-2-4-5 2-6 2-8z" fill="#4ade80" stroke="#166534" strokeWidth="1" />
    <path d="M29 11c3 0 7 3 8 6s-1 3-3 3-3-2-5-2-3-2-2-4 1-3 2-3z" fill="#4ade80" stroke="#166534" strokeWidth="1" />
    <path d="M31 28c2-1 5 0 5 2s-2 5-4 5-3-2-3-4 1-2 2-3z" fill="#4ade80" stroke="#166534" strokeWidth="1" />
    <ellipse cx="24" cy="24" rx="19" ry="6" fill="none" stroke="#fde047" strokeWidth="1.5" opacity="0.9" />
    <path d="M24 5v38" stroke="#ffffff" strokeWidth="1" opacity="0.5" />
  </svg>
);

/** Dashboard button beside ⭐ and 🔥 (every student). */
export const GeographyButton: React.FC<{ student: Student; variant: 'easy' | 'dark'; onOpen: () => void; id?: string }> = ({ student, variant, onOpen, id }) => {
  const label = gs(uiLangOf(student), 'tooltip');
  const cls =
    variant === 'easy'
      ? 'flex shrink-0 flex-col items-center rounded-2xl bg-white px-2.5 py-1.5 shadow ring-1 ring-sky-200 active:scale-95'
      : 'flex shrink-0 items-center gap-1.5 rounded-2xl border border-sky-300/60 bg-sky-400/10 px-3 py-1.5 text-xs font-black text-sky-100 hover:bg-sky-400/20';
  return (
    <button type="button" id={id ?? (variant === 'easy' ? 'easy-geography' : 'btn-geography')} title={label} aria-label={label} onClick={onOpen} className={`geo-dashboard-icon ${cls}`}>
      <GlobeIcon className={variant === 'easy' ? 'h-7 w-7' : 'h-5 w-5'} />
      {variant === 'easy' ? <span className="sr-only">{label}</span> : <span>{label}</span>}
    </button>
  );
};
