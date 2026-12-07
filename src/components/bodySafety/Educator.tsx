import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Language } from '../../types';
import type { UiLang } from '../../data/uiStrings';
import { kidSpeech } from '../../services/speechSynthesis';
import { bs } from '../../data/bodySafety/strings';

// Teacher Asha: a friendly female teacher (an invented character, not a real
// person) who reads the lesson aloud in the child's language with Sarvam's
// female voice (Priya). Every word she says is also shown as a caption, so
// the lesson works with the sound off. No microphone is used.

const VOICE_KEY = 'ps_bs_voice';

export function voicePreference(classNum: number): boolean {
  try {
    const v = localStorage.getItem(VOICE_KEY);
    if (v === 'on') return true;
    if (v === 'off') return false;
  } catch {
    /* private mode */
  }
  return classNum <= 4; // young children usually can't read the panels yet
}

export function useTeacherVoice(lang: UiLang, enabledByDefault: boolean) {
  const [speaking, setSpeaking] = useState(false);
  const [voiceOn, setVoiceOnState] = useState(enabledByDefault);
  const lastText = useRef('');
  const timer = useRef<number | null>(null);

  const stop = useCallback(() => {
    kidSpeech.stop();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!text) return;
      lastText.current = text;
      setSpeaking(true);
      if (timer.current) window.clearTimeout(timer.current);
      // A long line can't keep the "speaking" state forever if audio never ends.
      timer.current = window.setTimeout(() => setSpeaking(false), Math.min(60_000, 4000 + text.length * 90));
      void kidSpeech
        .speakText(text, lang as Language, { sarvamVoice: 'Priya', onEnd: () => setSpeaking(false), onError: () => setSpeaking(false) } as any)
        .catch(() => setSpeaking(false));
    },
    [lang]
  );

  const setVoiceOn = (on: boolean) => {
    setVoiceOnState(on);
    try {
      localStorage.setItem(VOICE_KEY, on ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    if (!on) stop();
  };

  useEffect(() => () => kidSpeech.stop(), []);
  // A new language: stop the old sentence.
  useEffect(() => stop(), [lang, stop]);

  return { speaking, speak, stop, replay: () => speak(lastText.current), voiceOn, setVoiceOn };
}

/** The teacher drawn in code: sari, bun, a warm smile; her mouth moves while she talks (not with reduced motion). */
export const TeacherFigure: React.FC<{ speaking: boolean; size?: number }> = ({ speaking, size = 96 }) => {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 100 110" width={size} height={size * 1.1} aria-hidden="true" className="shrink-0">
      <circle cx="50" cy="55" r="50" fill="#fce7f3" />
      {/* sari and blouse */}
      <path d="M 18 110 Q 20 78 50 74 Q 80 78 82 110 Z" fill="#db2777" />
      <path d="M 30 110 Q 40 84 68 76 L 74 80 Q 50 92 44 110 Z" fill="#facc15" opacity="0.9" />
      <rect x="44" y="60" width="12" height="16" rx="5" fill="#a86b45" />
      {/* hair and bun */}
      <circle cx="50" cy="20" r="11" fill="#1f140d" />
      <circle cx="50" cy="42" r="22" fill="#a86b45" />
      <path d="M 27 42 Q 27 18 50 18 Q 73 18 73 42 Q 66 28 50 29 Q 34 28 27 42 Z" fill="#1f140d" />
      {/* bindi, eyes, smile */}
      <circle cx="50" cy="33" r="1.6" fill="#be123c" />
      <circle cx="42" cy="42" r="2" fill="#1c1917" />
      <circle cx="58" cy="42" r="2" fill="#1c1917" />
      <circle cx="37" cy="48" r="3" fill="#fb7185" opacity="0.3" />
      <circle cx="63" cy="48" r="3" fill="#fb7185" opacity="0.3" />
      {speaking && !reduce ? (
        <ellipse cx="50" cy="52" rx="4" ry="3" fill="#7f1d1d">
          <animate attributeName="ry" values="1;3.2;1.4;2.8;1" dur="0.6s" repeatCount="indefinite" />
        </ellipse>
      ) : (
        <path d="M 43 51 Q 50 57 57 51" stroke="#7f1d1d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}
      {/* small earrings */}
      <circle cx="28" cy="47" r="1.8" fill="#facc15" />
      <circle cx="72" cy="47" r="1.8" fill="#facc15" />
    </svg>
  );
};

/**
 * Teacher Asha with a speech bubble (what she says is always written there,
 * so the lesson works with the sound off) and her voice controls.
 */
export const EducatorCard: React.FC<{
  lang: UiLang;
  caption: string;
  voice: ReturnType<typeof useTeacherVoice>;
}> = ({ lang, caption, voice }) => (
  <section id="bs-educator" aria-labelledby="bs-educator-name" className="rounded-3xl border-2 border-pink-200 bg-gradient-to-b from-pink-50 via-white to-violet-50 p-3 shadow-sm">
    <div className="relative rounded-2xl bg-white p-3 shadow-sm ring-2 ring-violet-200">
      <p className="sr-only">{bs(lang, 'captions')}</p>
      <p id="bs-caption" aria-live="polite" className="max-h-56 overflow-y-auto text-sm font-bold leading-relaxed text-stone-800 [overflow-wrap:anywhere]">
        {caption}
      </p>
      {/* the bubble's tail points at the teacher */}
      <span aria-hidden className="absolute -bottom-2 left-10 h-4 w-4 rotate-45 border-b-2 border-r-2 border-violet-200 bg-white" />
    </div>
    <div className="mt-2 flex items-end gap-3">
      <div className="w-20 shrink-0 sm:w-28 [&>svg]:h-auto [&>svg]:w-full">
        <TeacherFigure speaking={voice.speaking} />
      </div>
      <div className="min-w-0 flex-1 pb-1">
        <p id="bs-educator-name" className="text-sm font-black text-pink-700">
          👩‍🏫 {bs(lang, 'teacherName')}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {voice.speaking ? (
            <button type="button" id="bs-stop" onClick={voice.stop} className="min-h-[44px] rounded-2xl bg-stone-800 px-3 text-sm font-black text-white">
              ⏹ {bs(lang, 'stop')}
            </button>
          ) : (
            <button type="button" id="bs-listen" onClick={() => voice.speak(caption)} className="min-h-[44px] rounded-2xl bg-pink-600 px-3 text-sm font-black text-white">
              🔊 {bs(lang, 'listen')}
            </button>
          )}
          <button type="button" onClick={voice.replay} aria-label={bs(lang, 'replay')} title={bs(lang, 'replay')} className="min-h-[44px] min-w-[44px] rounded-2xl border-2 border-pink-200 bg-white px-2 text-sm font-black text-pink-700">
            ↻
          </button>
          <button
            type="button"
            id="bs-voice-toggle"
            aria-pressed={voice.voiceOn}
            aria-label={voice.voiceOn ? bs(lang, 'voiceOn') : bs(lang, 'voiceOff')}
            title={voice.voiceOn ? bs(lang, 'voiceOn') : bs(lang, 'voiceOff')}
            onClick={() => voice.setVoiceOn(!voice.voiceOn)}
            className="min-h-[44px] min-w-[44px] rounded-2xl border-2 border-stone-200 bg-white px-2 text-sm font-black text-stone-700"
          >
            {voice.voiceOn ? '🔈' : '🔇'}
          </button>
        </div>
      </div>
    </div>
  </section>
);
