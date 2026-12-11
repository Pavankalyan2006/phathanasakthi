// Icons for the two new home cards: a ringed planet (Space) and a palette (Creative Studio).
import React from 'react';

export const PlanetIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden>
    <defs><radialGradient id="ps-planet" cx="35%" cy="35%"><stop offset="0%" stopColor="#fde68a" /><stop offset="70%" stopColor="#f59e0b" /><stop offset="100%" stopColor="#b45309" /></radialGradient></defs>
    <ellipse cx="24" cy="25" rx="21" ry="7" fill="none" stroke="#7c3aed" strokeWidth="3" transform="rotate(-18 24 25)" />
    <circle cx="24" cy="24" r="12" fill="url(#ps-planet)" />
    <path d="M 4.5 30 A 21 7 0 0 0 43.5 20" fill="none" stroke="#7c3aed" strokeWidth="3" transform="rotate(-18 24 25)" />
    <circle cx="40" cy="8" r="1.8" fill="#fde047" /><circle cx="8" cy="10" r="1.2" fill="#fde047" />
  </svg>
);

export const PaletteIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden>
    <path d="M24 5C13 5 5 13 5 23c0 9 7 16 15 16 3 0 4-2 3-4-1-3 1-5 4-5h5c6 0 11-4 11-10C43 12 35 5 24 5z" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
    <circle cx="15" cy="20" r="3.2" fill="#ef4444" /><circle cx="22" cy="13" r="3.2" fill="#3b82f6" /><circle cx="31" cy="14" r="3.2" fill="#22c55e" /><circle cx="35" cy="22" r="3.2" fill="#a855f7" />
    <path d="M30 44 L41 27" stroke="#78350f" strokeWidth="3" strokeLinecap="round" /><path d="M41 27 l3 -5 -1 7z" fill="#f59e0b" />
  </svg>
);
