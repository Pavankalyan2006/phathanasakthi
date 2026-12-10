// Human Body Explorer icon and dashboard button — matches Pathana Shakthi's GlobeButton & BodySafetyButton.
// Tooltip: "Learn Human Body" (localized EN/TE/HI).

import React from 'react';
import type { UiLang } from '../../data/uiStrings';
import { hb } from '../../data/humanBody/strings';

export const HumanBodyIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="hb-bg" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    <circle cx="18" cy="18" r="16" fill="url(#hb-bg)" />
    {/* Friendly human silhouette */}
    <circle cx="18" cy="10.2" r="3.4" fill="#ffffff" />
    <path
      d="M11.5 16.5C11.5 15.1 12.6 14.3 14 14.3H22C23.4 14.3 24.5 15.1 24.5 16.5V22.2C24.5 23 23.8 23.6 23 23.6H21.2V28.5C21.2 29.3 20.5 30 19.7 30H16.3C15.5 30 14.8 29.3 14.8 28.5V23.6H13C12.2 23.6 11.5 23 11.5 22.2V16.5Z"
      fill="#ffffff"
    />
    {/* Tiny anatomical heart highlight */}
    <path
      d="M18.6 17.6C18.1 17 17.2 17.2 17.1 17.9C17 18.6 17.8 19.4 18.6 20C19.4 19.4 20.2 18.6 20.1 17.9C20 17.2 19.1 17 18.6 17.6Z"
      fill="#e11d48"
    />
  </svg>
);

export const HumanBodyButton: React.FC<{
  onClick: () => void;
  lang?: UiLang;
  variant?: 'easy' | 'dark';
  id?: string;
  className?: string;
}> = ({ onClick, lang = 'English', variant = 'dark', id, className = '' }) => {
  const tip = hb(lang, 'tooltip');
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      title={tip}
      aria-label={tip}
      data-testid="human-body-launcher"
      className={
        variant === 'easy'
          ? `inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-1.5 text-xs font-extrabold text-sky-900 shadow-sm transition-transform hover:scale-105 hover:bg-sky-100 active:scale-95 ${className}`
          : `inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-2.5 py-1 text-xs font-bold text-white transition-all hover:bg-white/25 active:scale-95 ${className}`
      }
    >
      <HumanBodyIcon size={20} />
      <span className="hidden sm:inline">{tip}</span>
    </button>
  );
};
