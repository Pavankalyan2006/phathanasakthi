import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

// Small pictures drawn in code (no image files): a girl hugging a heart for the
// "Remember" card, a girl waving beside the quiz, the stars of "You are brave",
// and the little heads on the Front / Back buttons. All fully clothed, friendly
// and non-identifying.

const SKIN = '#b07650';
const HAIR = '#22160e';

/** A girl in a frock hugging a big heart. */
export const GirlWithHeart: React.FC<{ className?: string }> = ({ className = 'h-28 w-28' }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <circle cx="60" cy="62" r="54" fill="#fdf2f8" />
    {/* plaits */}
    <path d="M 38 40 Q 32 62 36 76" stroke={HAIR} strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M 82 40 Q 88 62 84 76" stroke={HAIR} strokeWidth="6" fill="none" strokeLinecap="round" />
    <circle cx="36" cy="78" r="3" fill="#ec4899" />
    <circle cx="84" cy="78" r="3" fill="#ec4899" />
    {/* frock */}
    <path d="M 40 116 L 46 72 Q 60 66 74 72 L 80 116 Z" fill="#8b5cf6" />
    <rect x="55" y="58" width="10" height="10" rx="4" fill={SKIN} />
    {/* head */}
    <circle cx="60" cy="42" r="19" fill={SKIN} />
    <path d="M 41 42 Q 40 21 60 21 Q 80 21 79 42 Q 72 30 60 31 Q 48 30 41 42 Z" fill={HAIR} />
    <path d="M 52 44 Q 54 41 56 44" stroke="#1c1917" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 64 44 Q 66 41 68 44" stroke="#1c1917" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M 54 50 Q 60 55 66 50" stroke="#7f1d1d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="49" cy="49" r="3" fill="#fb7185" opacity="0.35" />
    <circle cx="71" cy="49" r="3" fill="#fb7185" opacity="0.35" />
    {/* heart held against the chest, arms around it */}
    <path d="M 60 104 C 44 94 38 86 38 78 C 38 72 43 68 48 68 C 53 68 57 71 60 75 C 63 71 67 68 72 68 C 77 68 82 72 82 78 C 82 86 76 94 60 104 Z" fill="#f43f5e" stroke="#be123c" strokeWidth="1.5" />
    <path d="M 46 74 Q 50 71 54 73" stroke="#fecdd3" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 40 74 Q 46 92 58 90" stroke={SKIN} strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M 80 74 Q 74 92 62 90" stroke={SKIN} strokeWidth="6" fill="none" strokeLinecap="round" />
  </svg>
);

/** A girl in a school uniform waving hello (the hand waves unless motion is reduced). */
export const WavingGirl: React.FC<{ className?: string }> = ({ className = 'h-32 w-24' }) => {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 90 130" className={className} aria-hidden="true">
      <ellipse cx="45" cy="124" rx="28" ry="4" fill="#ddd6fe" />
      {/* legs and shoes */}
      <rect x="35" y="94" width="7" height="26" rx="3" fill={SKIN} />
      <rect x="48" y="94" width="7" height="26" rx="3" fill={SKIN} />
      <rect x="32" y="118" width="12" height="5" rx="2.5" fill="#1c1917" />
      <rect x="46" y="118" width="12" height="5" rx="2.5" fill="#1c1917" />
      {/* uniform: shirt and pinafore */}
      <path d="M 28 98 L 32 58 Q 45 52 58 58 L 62 98 Z" fill="#7c3aed" />
      <path d="M 34 60 L 45 66 L 56 60 L 54 56 Q 45 52 36 56 Z" fill="#f5f3ff" />
      {/* left arm down */}
      <path d="M 31 60 Q 24 74 26 88" stroke={SKIN} strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* right arm waving */}
      <g style={{ transformOrigin: '60px 60px' }}>
        {!reduce && <animateTransform attributeName="transform" type="rotate" values="-8 60 60;14 60 60;-8 60 60" dur="1.4s" repeatCount="indefinite" />}
        <path d="M 59 60 Q 70 50 72 36" stroke={SKIN} strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="72" cy="33" r="5" fill={SKIN} />
      </g>
      {/* head with two plaits and ribbons */}
      <rect x="41" y="46" width="8" height="9" rx="3" fill={SKIN} />
      <circle cx="45" cy="33" r="16" fill={SKIN} />
      <path d="M 29 33 Q 28 15 45 15 Q 62 15 61 33 Q 55 23 45 24 Q 35 23 29 33 Z" fill={HAIR} />
      <path d="M 30 30 Q 25 44 28 56" stroke={HAIR} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M 60 30 Q 65 44 62 56" stroke={HAIR} strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="28" cy="57" r="3" fill="#ec4899" />
      <circle cx="62" cy="57" r="3" fill="#ec4899" />
      <circle cx="39" cy="34" r="1.9" fill="#1c1917" />
      <circle cx="51" cy="34" r="1.9" fill="#1c1917" />
      <path d="M 40 40 Q 45 45 50 40" stroke="#7f1d1d" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** A small round head for the Front / Back buttons: a face, or the back of the hair. */
export const ViewHead: React.FC<{ view: 'front' | 'back'; className?: string }> = ({ view, className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#ffffff" opacity="0.9" />
    <circle cx="12" cy="13" r="7" fill={SKIN} />
    {view === 'front' ? (
      <>
        <path d="M 5 13 Q 5 5 12 5 Q 19 5 19 13 Q 16 8.5 12 9 Q 8 8.5 5 13 Z" fill={HAIR} />
        <circle cx="9.5" cy="13.5" r="0.9" fill="#1c1917" />
        <circle cx="14.5" cy="13.5" r="0.9" fill="#1c1917" />
        <path d="M 10 16.2 Q 12 17.6 14 16.2" stroke="#7f1d1d" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="12" cy="12.5" r="7.3" fill={HAIR} />
        <path d="M 12 6 L 12 19" stroke="#3b2a1d" strokeWidth="0.8" />
      </>
    )}
  </svg>
);

/** A friendly star for "You are brave!". */
export const BraveStar: React.FC<{ className?: string }> = ({ className = 'h-16 w-16' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M32 4 L40 22 L60 24 L45 37 L50 57 L32 46 L14 57 L19 37 L4 24 L24 22 Z" fill="#facc15" stroke="#eab308" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="26" cy="30" r="2" fill="#78350f" />
    <circle cx="38" cy="30" r="2" fill="#78350f" />
    <path d="M 26 37 Q 32 42 38 37" stroke="#78350f" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="21" cy="35" r="2.4" fill="#fb7185" opacity="0.5" />
    <circle cx="43" cy="35" r="2.4" fill="#fb7185" opacity="0.5" />
  </svg>
);

/** A short burst of confetti (nothing under reduced motion). */
export const Confetti: React.FC<{ count?: number }> = ({ count = 36 }) => {
  const reduce = useReducedMotion();
  const pieces = React.useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 9) * 0.06,
        dur: 1.4 + ((i * 13) % 10) / 10,
        color: ['#f472b6', '#a78bfa', '#facc15', '#34d399', '#60a5fa'][i % 5],
        rot: (i * 47) % 360,
        size: 6 + (i % 4) * 2,
      })),
    [count]
  );
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-0 block rounded-sm"
          style={{ left: `${p.left}%`, width: p.size, height: p.size * 0.6, background: p.color }}
          initial={{ y: -20, rotate: p.rot, opacity: 1 }}
          animate={{ y: 420, rotate: p.rot + 540, opacity: 0 }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
};

/** A count-up number (shows the final value at once under reduced motion). */
export const CountUp: React.FC<{ to: number; id?: string; className?: string }> = ({ to, id, className }) => {
  const reduce = useReducedMotion();
  const [n, setN] = React.useState(reduce ? to : 0);
  React.useEffect(() => {
    if (reduce) {
      setN(to);
      return;
    }
    let i = 0;
    setN(0);
    const timer = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= to) window.clearInterval(timer);
    }, 90);
    return () => window.clearInterval(timer);
  }, [to, reduce]);
  return (
    <span id={id} className={className}>
      {n}
    </span>
  );
};
