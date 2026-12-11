// Pathana Shakthi — Human Body Explorer (Classes 1–10).
// Complete interactive 3D human anatomy module (one real 3D model, no 2D mode): 6 learning cards, 9 layers,
// 23 external parts, 10 internal organs, skeleton & muscles, 7 body systems, 5 senses,
// 9 health topics, 6 ten-question multilingual quizzes, audio narration with captions,
// and offline-resilient progress/star sync.

import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Info,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
  Award,
  RefreshCw,
} from 'lucide-react';
import type { Student } from '../../types';
import type { UiLang } from '../../data/uiStrings';
import { kidPrefs, setDeviceUiLang, uiLangOf } from '../../services/kidPrefs';
import { kidSpeech } from '../../services/speechSynthesis';
import { EXPLORER_TEXT as XT, fill, topicsFor, type ExplorerTopic } from '../../data/humanBody/explorer';
import { FindOnModelGame } from './FindOnModelGame';
import { authService } from '../../services/authService';
import { STUDENT_UPDATED_EVENT } from '../../services/progressSync';
import { LanguageSwitch } from '../easy/EasyBits';
import {
  ANATOMY_LAYERS,
  ANIMATION_LABELS,
  BAND_META,
  BODY_SYSTEMS,
  CAMERA_LABELS,
  EXTERNAL_BODY_PARTS,
  FIVE_SENSES,
  HEALTH_TOPICS,
  INTERNAL_ORGANS,
  LAYER_LABELS,
  SECTION_CARDS,
  SKELETON_MUSCLE_ITEMS,
  bandOf,
  bandTx,
  classNumOf,
  hb,
  searchAnatomy,
  tx,
  type AnatomyLayer,
  type AnimationMode,
  type CameraView,
  type QuickCheckQuestion,
  type SectionId,
  type HumanBodyProgress,
} from '../../data/humanBody';
import {
  overallSummary,
  recordActivityCompleted,
  recordQuizResult,
  recordSectionLessonComplete,
  recordSectionVisited,
  recordStudyItem,
  sectionPercent,
  studiedCountForSection,
  totalItemsForSection,
} from '../../data/humanBody/progress';
import {
  humanBodyApi,
  readCachedHumanBodyProgress,
  writeCachedHumanBodyProgress,
} from '../../services/humanBodyApi';
import { ANATOMY_ATTRIBUTION, STRUCTURES, getStructure } from '../../data/humanBody/anatomyModel';
import { HumanBodyQuiz } from './HumanBodyQuiz';
import {
  HealthHabitChecklist,
  MuscleMovementDemo,
  SenseScenarioActivity,
  SystemOrderActivity,
} from './HumanBodyActivities';
import { HumanBodyIcon } from './HumanBodyIcon';

const HumanAnatomy3D = lazy(() => import('./three/HumanAnatomy3D'));

const HERO_CAMERA = { type: 'view' as const, seq: 0 };

/** The part of the body each health topic is about, lit up on the model. */
const HEALTH_PART: Record<string, string> = {
  hygiene: 'skin', handwashing: 'hands', dental: 'teeth', nutrition: 'digestive', exercise: 'muscular',
  sleep: 'brain', hydration: 'kidneys', posture: 'spine', prevention: 'skin',
};

/** The colour of each layer's dot in the layer manager (matches the model's colours). */
const LAYER_DOT: Record<AnatomyLayer, string> = {
  external: '#cf9672', skeleton: '#d6cbb0', muscular: '#c25a4c', nervous: '#f2c94c', circulatory: '#d63a3a',
  respiratory: '#ee9a9a', digestive: '#e3a27c', urinary: '#e7c37c', organs: '#8e3b2f',
};

/* Custom rich 3D-styled SVG previews for the 6 Home Cards */
const SectionPreviewArt: React.FC<{ kind: SectionId }> = ({ kind }) => {
  switch (kind) {
    case 'external':
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-28" aria-hidden="true">
          <defs>
            <radialGradient id="hb-ext-g" cx="50%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#0284c7" />
            </radialGradient>
          </defs>
          <rect x="6" y="6" width="108" height="72" rx="16" fill="#e0f2fe" />
          <circle cx="60" cy="23" r="9.5" fill="url(#hb-ext-g)" />
          <rect x="46" y="34" width="28" height="24" rx="8" fill="#0284c7" />
          <rect x="35" y="36" width="9" height="21" rx="4.5" fill="#38bdf8" />
          <rect x="76" y="36" width="9" height="21" rx="4.5" fill="#38bdf8" />
          <rect x="49" y="59" width="9" height="16" rx="4" fill="#0369a1" />
          <rect x="62" y="59" width="9" height="16" rx="4" fill="#0369a1" />
        </svg>
      );
    case 'organs':
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-28" aria-hidden="true">
          <rect x="6" y="6" width="108" height="72" rx="16" fill="#ffe4e6" />
          <ellipse cx="44" cy="44" rx="14" ry="20" fill="#fda4af" stroke="#e11d48" strokeWidth="2" />
          <ellipse cx="76" cy="44" rx="13" ry="19" fill="#fda4af" stroke="#e11d48" strokeWidth="2" />
          <path
            d="M60 34 C54 26 45 34 50 43 L60 56 L70 43 C75 34 66 26 60 34 Z"
            fill="#e11d48"
            stroke="#881337"
            strokeWidth="1.5"
          />
          <rect x="57" y="14" width="6" height="16" rx="3" fill="#38bdf8" />
        </svg>
      );
    case 'skeleton':
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-28" aria-hidden="true">
          <rect x="6" y="6" width="108" height="72" rx="16" fill="#fef3c7" />
          <circle cx="60" cy="21" r="9" fill="#fffbeb" stroke="#b45309" strokeWidth="2" />
          <line x1="60" y1="31" x2="60" y2="66" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />
          {[38, 46, 54].map((y) => (
            <path key={y} d={`M42 ${y} Q60 ${y - 6} 78 ${y}`} fill="none" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" />
          ))}
          <ellipse cx="60" cy="67" rx="16" ry="6" fill="#fffbeb" stroke="#b45309" strokeWidth="2" />
        </svg>
      );
    case 'systems':
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-28" aria-hidden="true">
          <rect x="6" y="6" width="108" height="72" rx="16" fill="#ede9fe" />
          <circle cx="60" cy="42" r="22" fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeDasharray="5 3" />
          <circle cx="60" cy="20" r="6" fill="#ec4899" />
          <circle cx="80" cy="42" r="6" fill="#e11d48" />
          <circle cx="60" cy="64" r="6" fill="#0ea5e9" />
          <circle cx="40" cy="42" r="6" fill="#f59e0b" />
          <circle cx="60" cy="42" r="8" fill="#7c3aed" />
        </svg>
      );
    case 'senses':
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-28" aria-hidden="true">
          <rect x="6" y="6" width="108" height="72" rx="16" fill="#d1fae5" />
          <ellipse cx="60" cy="42" rx="28" ry="15" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
          <circle cx="60" cy="42" r="9.5" fill="#10b981" />
          <circle cx="60" cy="42" r="4.5" fill="#064e3b" />
          <circle cx="63" cy="39" r="2" fill="#ffffff" />
        </svg>
      );
    case 'health':
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-28" aria-hidden="true">
          <rect x="6" y="6" width="108" height="72" rx="16" fill="#ccfbf1" />
          <path d="M60 15 L84 25 V44 C84 58 72 68 60 72 C48 68 36 58 36 44 V25 Z" fill="#14b8a6" />
          <rect x="56" y="30" width="8" height="24" rx="2" fill="#ffffff" />
          <rect x="48" y="38" width="24" height="8" rx="2" fill="#ffffff" />
        </svg>
      );
  }
};

/* Inline quick knowledge check for parts/organs */
const InlineQuickCheck: React.FC<{
  question: QuickCheckQuestion;
  lang: UiLang;
  itemKey: string;
}> = ({ question, lang, itemKey }) => {
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => {
    setPicked(null);
  }, [itemKey]);

  const ok = picked === question.correctIndex;
  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
      <h4 className="text-xs font-extrabold uppercase tracking-wide text-sky-800">{hb(lang, 'quickCheck')}</h4>
      <p className="mt-1 text-sm font-bold text-slate-900">{tx(question.prompt, lang)}</p>
      <div className="mt-2.5 space-y-1.5">
        {question.options.map((opt, idx) => {
          const isChosen = picked === idx;
          const isRight = idx === question.correctIndex;
          const style =
            picked !== null
              ? isRight
                ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                : isChosen
                ? 'border-rose-400 bg-rose-50 text-rose-950'
                : 'border-slate-200 bg-white text-slate-500'
              : 'border-sky-200 bg-white text-slate-800 hover:bg-sky-100/70';
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setPicked(idx)}
              className={`block w-full rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${style}`}
            >
              {tx(opt, lang)}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className={`mt-2 text-xs font-semibold ${ok ? 'text-emerald-800' : 'text-amber-900'}`}>
          {ok ? `${hb(lang, 'correct')}! ` : `${hb(lang, 'incorrect')} — `}
          {tx(question.explanation, lang)}
        </p>
      )}
    </div>
  );
};

export interface HumanBodyPageProps {
  student: Student | null;
  onBack: () => void;
  onOpenBodySafety?: () => void;
  onStarsUpdated?: (stars: number) => void;
}

export const HumanBodyPage: React.FC<HumanBodyPageProps> = ({
  student,
  onBack,
  onOpenBodySafety,
  onStarsUpdated,
}) => {
  const rawClass = classNumOf(student?.grade);
  const classMissing = rawClass === null;
  const classNum = rawClass ?? 1;
  const band = bandOf(classNum);
  const studentId = student?.id || 'guest';

  // Language synchronized with existing Pathana Shakthi profile preference
  const [lang, setLang] = useState<UiLang>(() => uiLangOf(student));
  useEffect(() => {
    setLang(uiLangOf(student));
  }, [student?.id, student?.appLanguage]);

  const changeLang = (next: UiLang) => {
    setLang(next);
    if (authService.getSession()) {
      kidPrefs.setLanguage(next);
    } else {
      setDeviceUiLang(next);
    }
  };

  // Active section (null = Home with the topic cards) & active quiz mode
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [quizCategory, setQuizCategory] = useState<SectionId | null>(null);
  const [findOpen, setFindOpen] = useState(false);
  const [labelMode, setLabelMode] = useState<'off' | 'selected' | 'all'>('selected');
  const [heroLayer, setHeroLayer] = useState<AnatomyLayer>('external');

  // 3D anatomy state — switching layers preserves selectedPartId
  const [layer, setLayer] = useState<AnatomyLayer>('external');
  // Further layers shown together with the main one, and "show only the selected part".
  const [extraLayers, setExtraLayers] = useState<AnatomyLayer[]>([]);
  const [isolate, setIsolate] = useState(false);
  // A structure with no lesson of its own (e.g. the kneecap, the aorta), picked on the model.
  const [structureId, setStructureId] = useState<string | null>(null);
  const [selectedPartId, setSelectedPartId] = useState<string>('head');
  const [cameraView, setCameraView] = useState<CameraView>('front');
  const [cameraCommand, setCameraCommand] = useState<{
    type: 'view' | 'zoomIn' | 'zoomOut' | 'reset' | 'focus';
    seq: number;
  }>({ type: 'view', seq: 0 });

  // Animation controls
  const [animationMode, setAnimationMode] = useState<AnimationMode>('idle');
  const [playing, setPlaying] = useState<boolean>(true);
  const [hasPausedOnce, setHasPausedOnce] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1.0);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [restartToken, setRestartToken] = useState<number>(0);
  const [armFlex, setArmFlex] = useState<number>(0);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const searchResults = useMemo(() => searchAnatomy(searchQuery, lang), [searchQuery, lang]);

  // Progress & sync state
  const [progress, setProgress] = useState<HumanBodyProgress>(() =>
    readCachedHumanBodyProgress(studentId, classNum)
  );
  const [syncBadge, setSyncBadge] = useState<'local' | 'synced'>('local');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Audio narration with captions (never auto-plays!)
  const [speaking, setSpeaking] = useState(false);
  const [captionText, setCaptionText] = useState<string | null>(null);
  const speechActiveRef = useRef(false);

  // Narration uses the app's own voice service (Sarvam's Indian voices, device voice offline).
  const stopNarration = () => {
    speechActiveRef.current = false;
    setSpeaking(false);
    kidSpeech.stop();
  };

  const speakExplanation = (text: string) => {
    stopNarration();
    setCaptionText(text);
    speechActiveRef.current = true;
    setSpeaking(true);
    const done = () => {
      speechActiveRef.current = false;
      setSpeaking(false);
    };
    void kidSpeech.speakText(text, lang, { onEnd: done }).catch(done);
  };

  useEffect(() => {
    return () => stopNarration();
  }, []);

  // Load server progress on mount when authenticated
  useEffect(() => {
    setProgress(readCachedHumanBodyProgress(studentId, classNum));
    if (!student?.id) return;
    let alive = true;
    humanBodyApi
      .mine()
      .then((res) => {
        if (!alive || !res?.progress) return;
        setProgress(res.progress);
        writeCachedHumanBodyProgress(studentId, res.progress);
        setSyncBadge('synced');
      })
      .catch(() => {
        if (alive) setSyncBadge('local');
      });
    return () => {
      alive = false;
    };
  }, [studentId, classNum, student?.id]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 3400);
  };

  const persistProgress = async (
    next: HumanBodyProgress,
    apiPayload: Parameters<typeof humanBodyApi.saveProgress>[0]
  ) => {
    setProgress(next);
    writeCachedHumanBodyProgress(studentId, next);
    if (!student?.id) return;
    try {
      const res = await humanBodyApi.saveProgress({ ...apiPayload, progress: next });
      if (res?.progress) {
        setProgress(res.progress);
        writeCachedHumanBodyProgress(studentId, res.progress);
        setSyncBadge('synced');
      }
      if (typeof res?.stars === 'number') {
        onStarsUpdated?.(res.stars);
        window.dispatchEvent(new CustomEvent(STUDENT_UPDATED_EVENT));
      }
    } catch {
      setSyncBadge('local');
    }
  };

  // Open a section from Home card or switcher
  const openSection = (
    sec: SectionId,
    initialItemId?: string,
    opts?: { layer?: AnatomyLayer; anim?: AnimationMode }
  ) => {
    stopNarration();
    setCaptionText(null);
    setQuizCategory(null);
    setFindOpen(false);
    setStructureId(null);
    setIsolate(false);
    setExtraLayers([]);
    setActiveSection(sec);
    const card = SECTION_CARDS.find((c) => c.id === sec);
    if (card) {
      setLayer(opts?.layer ?? card.defaultLayer);
      setAnimationMode(opts?.anim ?? card.defaultAnim);
    }
    setStepIndex(0);
    setPlaying(true);
    setHasPausedOnce(false);

    if (initialItemId) {
      setSelectedPartId(initialItemId);
    } else if (sec === 'external') {
      setSelectedPartId('head');
    } else if (sec === 'organs') {
      setSelectedPartId('heart');
    } else if (sec === 'skeleton') {
      setSelectedPartId('skeleton_overview');
    } else if (sec === 'systems') {
      setSelectedPartId('circulatory');
    } else if (sec === 'senses') {
      setSelectedPartId('sight');
    } else if (sec === 'health') {
      setSelectedPartId('hygiene');
    }

    const updated = recordSectionVisited(progress, sec);
    if (updated !== progress) {
      void persistProgress(updated, { section: sec });
    }
  };

  // Clicking on the 3D model updates selection smoothly across sections
  const handleModelSelect = (partId: string) => {
    if (partId.startsWith('s:')) {
      // A structure with its own small card (the lesson underneath stays where it was).
      setStructureId(partId.slice(2));
      return;
    }
    setStructureId(null);
    setSelectedPartId(partId);
    if (activeSection === 'external' && EXTERNAL_BODY_PARTS.some((p) => p.id === partId)) return;
    if (activeSection === 'organs' && INTERNAL_ORGANS.some((o) => o.id === partId)) return;
    if (activeSection === 'skeleton' && SKELETON_MUSCLE_ITEMS.some((s) => s.id === partId)) return;

    // If student switched to an internal layer while in another section and clicked an organ/bone, jump gracefully
    if (INTERNAL_ORGANS.some((o) => o.id === partId) && activeSection !== 'organs') {
      setActiveSection('organs');
    } else if (SKELETON_MUSCLE_ITEMS.some((s) => s.id === partId) && activeSection !== 'skeleton') {
      setActiveSection('skeleton');
    } else if (EXTERNAL_BODY_PARTS.some((p) => p.id === partId) && activeSection !== 'external') {
      setActiveSection('external');
    }
  };

  // Mark item studied
  const handleMarkStudied = (sec: SectionId, itemId: string) => {
    const updated = recordStudyItem(progress, sec, itemId);
    void persistProgress(updated, { section: sec, studyItemId: itemId });
  };

  const handleCompleteActivity = (activityId: string) => {
    const updated = recordActivityCompleted(progress, activityId);
    if (updated !== progress) {
      void persistProgress(updated, { activityId });
    }
  };

  const handleCompleteSectionLesson = (sec: SectionId) => {
    const result = recordSectionLessonComplete(progress, sec);
    if (!result.eligible) {
      showToast(
        lang === 'Telugu'
          ? 'విభాగం పూర్తి చేయడానికి కనీసం 2 అంశాలను "నేర్చుకున్నాను" అని గుర్తించండి.'
          : lang === 'Hindi'
          ? 'अध्याय पूरा करने के लिए कम से कम 2 अंगों/विषयों को "अध्ययन पूर्ण" चिह्नित करें।'
          : 'Study and mark at least 2 items in this section before completing the lesson.'
      );
      return;
    }
    void persistProgress(result.progress, { completeLessonSection: sec });
    if (result.starsAwarded > 0) {
      showToast(hb(lang, 'starsEarned', { n: result.starsAwarded }));
    }
  };

  const handleQuizComplete = async (payload: {
    category: SectionId;
    classNum: number;
    attempt: number;
    score: number;
    total: number;
    answers: Record<string, number>;
    questionIds: string[];
  }) => {
    const localRes = recordQuizResult(progress, {
      category: payload.category,
      classNum: payload.classNum,
      score: payload.score,
      total: payload.total,
      questionIds: payload.questionIds,
    });
    setProgress(localRes.progress);
    writeCachedHumanBodyProgress(studentId, localRes.progress);

    if (student?.id) {
      try {
        const apiRes = await humanBodyApi.submitQuiz({
          category: payload.category,
          classNum: payload.classNum,
          attempt: payload.attempt,
          answers: payload.answers,
          questionIds: payload.questionIds,
        });
        if (apiRes?.progress) {
          setProgress(apiRes.progress);
          writeCachedHumanBodyProgress(studentId, apiRes.progress);
          setSyncBadge('synced');
        }
        if (typeof apiRes?.stars === 'number') {
          onStarsUpdated?.(apiRes.stars);
          window.dispatchEvent(new CustomEvent(STUDENT_UPDATED_EVENT));
        }
        return { starsAdded: apiRes.starsAdded };
      } catch {
        setSyncBadge('local');
      }
    }
    return { starsAdded: localRes.starsAwarded };
  };

  const triggerCamera = (type: 'view' | 'zoomIn' | 'zoomOut' | 'reset' | 'focus', view?: CameraView) => {
    if (view) setCameraView(view);
    if (type === 'reset') setCameraView('front');
    setCameraCommand((prev) => ({ type, seq: prev.seq + 1 }));
  };

  // Resolve active entity for inspection panel
  const selectedExternal = EXTERNAL_BODY_PARTS.find((p) => p.id === selectedPartId) || EXTERNAL_BODY_PARTS[0];
  const selectedOrgan = INTERNAL_ORGANS.find((o) => o.id === selectedPartId) || INTERNAL_ORGANS[0];
  const selectedSkel = SKELETON_MUSCLE_ITEMS.find((s) => s.id === selectedPartId) || SKELETON_MUSCLE_ITEMS[0];
  const selectedSystem = BODY_SYSTEMS.find((s) => s.id === selectedPartId) || BODY_SYSTEMS[0];
  const selectedSense = FIVE_SENSES.find((s) => s.id === selectedPartId) || FIVE_SENSES[0];
  const selectedHealth = HEALTH_TOPICS.find((h) => h.id === selectedPartId) || HEALTH_TOPICS[0];

  // Which partId to highlight on the 3D model for the active section
  const modelHighlightId = useMemo(() => {
    if (structureId) return `s:${structureId}`;
    if (activeSection === 'external') return selectedExternal.id;
    if (activeSection === 'organs') return selectedOrgan.id;
    if (activeSection === 'skeleton') return selectedSkel.id;
    if (activeSection === 'systems') return selectedSystem.id;
    if (activeSection === 'senses') return selectedSense.organPartId;
    return HEALTH_PART[selectedHealth.id] ?? 'skin';
  }, [structureId, activeSection, selectedExternal.id, selectedOrgan.id, selectedSkel.id, selectedSystem, selectedSense.organPartId, selectedHealth.id]);

  // Synchronized animation step captions
  const currentAnimationSteps = useMemo(() => {
    if (activeSection === 'organs' && selectedOrgan.animationSteps.length > 0) {
      return selectedOrgan.animationSteps;
    }
    if (activeSection === 'systems' && selectedSystem.steps.length > 0) {
      return selectedSystem.steps;
    }
    const fallbackOrgan =
      animationMode === 'heartbeat'
        ? INTERNAL_ORGANS.find((o) => o.id === 'heart')
        : animationMode === 'breathing'
        ? INTERNAL_ORGANS.find((o) => o.id === 'lungs')
        : animationMode === 'digestion'
        ? INTERNAL_ORGANS.find((o) => o.id === 'stomach')
        : INTERNAL_ORGANS.find((o) => o.id === 'brain');
    return fallbackOrgan?.animationSteps || [];
  }, [activeSection, selectedOrgan, selectedSystem, animationMode]);

  const activeStepCaption = currentAnimationSteps[stepIndex % Math.max(1, currentAnimationSteps.length)];

  const summary = useMemo(() => overallSummary(progress), [progress]);

  // Every pickable part's name in the child's language, for labels pinned on the model and the hover name.
  const partNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const p of EXTERNAL_BODY_PARTS) names[p.id] = tx(p.name, lang);
    for (const o of INTERNAL_ORGANS) names[o.id] = tx(o.name, lang);
    for (const s of SKELETON_MUSCLE_ITEMS) names[s.id] = tx(s.name, lang);
    for (const st of STRUCTURES) names[`s:${st.id}`] = tx(st.name, lang);
    return names;
  }, [lang]);

  const topics = useMemo(() => topicsFor(classNum), [classNum]);

  const selectedStructure = structureId ? getStructure(structureId) : undefined;
  const structureCard = selectedStructure ? (
    <div className="rounded-3xl border-2 border-violet-200 bg-white p-5 shadow-sm" data-testid="structure-card" data-structure={selectedStructure.id}>
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-violet-600">
        {XT.structure[lang]} · {LAYER_LABELS[selectedStructure.layer][lang]}
      </p>
      <h3 className="mt-1 text-xl font-black text-slate-900">{tx(selectedStructure.name, lang)}</h3>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-700">{tx(selectedStructure.about, lang)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => speakExplanation(`${tx(selectedStructure.name, lang)}. ${tx(selectedStructure.about, lang)}`)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-violet-700"
        >
          <Volume2 className="h-3.5 w-3.5" /> {hb(lang, 'listen')}
        </button>
        <button
          type="button"
          onClick={() => {
            setLayer(selectedStructure.layer);
            triggerCamera('focus');
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          {XT.focusPart[lang]}
        </button>
        <button
          type="button"
          data-testid="structure-close"
          onClick={() => setStructureId(null)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          {XT.backToLesson[lang]}
        </button>
      </div>
      <p className="mt-3 text-[11px] font-medium text-slate-400">{XT.structureNote[lang]} {hb(lang, 'reviewedSource')}</p>
    </div>
  ) : null;

  const openTopic = (t: ExplorerTopic) => openSection(t.section, t.itemId, { layer: t.layer, anim: t.anim });

  // A tap on the landing model opens that part in its own section.
  const openPartFromHero = (partId: string) => {
    if (EXTERNAL_BODY_PARTS.some((p) => p.id === partId)) openSection('external', partId, { layer: 'external' });
    else if (INTERNAL_ORGANS.some((o) => o.id === partId)) {
      const organ = INTERNAL_ORGANS.find((o) => o.id === partId)!;
      openSection('organs', partId, { layer: organ.layer, anim: organ.animationMode });
    } else {
      const sm = SKELETON_MUSCLE_ITEMS.find((s) => s.id === partId);
      if (sm) openSection('skeleton', partId, { layer: sm.layer, anim: sm.animationMode });
    }
  };

  const finishFindGame = (firstTry: number, total: number) => {
    // Only a real result counts: at least two thirds found on the first try.
    if (firstTry * 3 < total * 2) return;
    const activityId = `find3d:${band}`;
    const updated = recordActivityCompleted(progress, activityId);
    if (updated !== progress) void persistProgress(updated, { activityId });
  };

  const isItemStudied = (sec: SectionId, id: string): boolean => {
    if (sec === 'external') return progress.partsStudied.includes(id);
    if (sec === 'organs') return progress.organsLearned.includes(id);
    if (sec === 'skeleton') return progress.activitiesCompleted.includes(`skeleton:${id}`);
    if (sec === 'systems') return progress.systemsCompleted.includes(id as typeof selectedSystem.id);
    if (sec === 'senses') return progress.sensesCompleted.includes(id);
    if (sec === 'health') return progress.healthTopicsRead.includes(id);
    return false;
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-12 text-slate-900" data-testid="human-body-page">
      {/* Top Bar */}
      <header className="z-30 sm:sticky sm:top-0 border-b border-slate-200/90 bg-white/95 shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (findOpen) {
                  setFindOpen(false);
                } else if (quizCategory) {
                  setQuizCategory(null);
                } else if (activeSection) {
                  stopNarration();
                  setActiveSection(null);
                } else {
                  stopNarration();
                  onBack();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-700 transition hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{activeSection || quizCategory ? hb(lang, 'home') : hb(lang, 'back')}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <HumanBodyIcon size={34} />
              <div>
                <h1 className="text-base font-black leading-tight text-slate-900 sm:text-lg">
                  {hb(lang, 'pageTitle')}
                </h1>
                <p className="text-xs font-semibold text-slate-500">{hb(lang, 'pageSubtitle')}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Class Band Badge */}
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-900"
              data-testid="class-band-badge"
            >
              <Compass className="h-3.5 w-3.5 text-sky-600" />
              {tx(BAND_META[band].label, lang)} · {tx(BAND_META[band].levelName, lang)}
            </span>

            <LanguageSwitch lang={lang} onChange={changeLang} />
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-lg">
          {toastMsg}
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        {/* Safe fallback banner if class missing on profile */}
        {classMissing && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
            <Info className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{hb(lang, 'classFallbackNotice')}</span>
          </div>
        )}

        {/* Search Bar */}
        <div className="relative mb-5">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={hb(lang, 'searchPlaceholder')}
              aria-label={hb(lang, 'searchPlaceholder')}
              className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                ×
              </button>
            )}
          </div>
          {searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 z-20 mt-1.5 max-h-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              {searchResults.length === 0 ? (
                <p className="px-3 py-2 text-xs font-semibold text-slate-500">{hb(lang, 'searchNoMatch')}</p>
              ) : (
                searchResults.map((hit) => (
                  <button
                    key={`${hit.section}-${hit.itemId}`}
                    type="button"
                    onClick={() => {
                      openSection(hit.section, hit.itemId);
                      if (hit.layer) setLayer(hit.layer);
                      setSearchQuery('');
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-sky-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{hit.title}</p>
                      <p className="truncate text-xs text-slate-500">{hit.subtitle}</p>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-600">
                      {hit.section}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* ===================== FIND-IT GAME ===================== */}
        {activeSection === null && quizCategory === null && findOpen && (
          <FindOnModelGame
            classNum={classNum}
            lang={lang}
            labels={partNames}
            onFinish={finishFindGame}
            onClose={() => setFindOpen(false)}
          />
        )}

        {/* ===================== HOME VIEW (topic cards + live model) ===================== */}
        {activeSection === null && quizCategory === null && !findOpen && (
          <div className="space-y-6" data-testid="human-body-home">
            {/* Hero: the child, their progress, and a live 3D body to spin and tap */}
            <section className="grid gap-4 overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-violet-50 p-4 shadow-sm sm:p-6 lg:grid-cols-[1.1fr_1fr]">
              <div className="flex min-w-0 flex-col justify-center gap-5">
                <div>
                  <p className="text-sm font-extrabold text-violet-700" data-testid="hb-greeting">
                    {fill(XT.hello[lang], { name: (student?.name || '').split(' ')[0] || '🙂' })}
                  </p>
                  <h2 className="mt-1 text-2xl font-black leading-tight text-slate-900 sm:text-3xl" data-testid="hb-heading">
                    {XT.heading[lang]}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-slate-600">{XT.subheading[lang]}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-extrabold">
                    <span className="rounded-full bg-white px-3 py-1 text-slate-700 ring-1 ring-slate-200" data-testid="hb-class">
                      {fill(XT.classLabel[lang], { n: classNum })} · {tx(BAND_META[band].label, lang)}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-slate-700 ring-1 ring-slate-200">{XT.language[lang]}</span>
                  </div>
                  <p className="mt-2 max-w-xl text-xs font-semibold text-slate-500">{tx(BAND_META[band].focus, lang)}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { v: `${summary.overallPercent}%`, l: XT.overall[lang], c: 'text-sky-700' },
                    { v: `${summary.sectionsCompleted} / 6`, l: XT.lessonsDone[lang], c: 'text-violet-700' },
                    { v: summary.partsStudiedCount + summary.organsLearnedCount, l: XT.partsStudied[lang], c: 'text-emerald-700' },
                    { v: `${summary.quizzesPassed} / 6`, l: XT.quizzesPassed[lang], c: 'text-amber-600' },
                  ].map((st) => (
                    <div key={st.l} className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-center">
                      <p className={`text-lg font-black ${st.c}`}>{st.v}</p>
                      <p className="text-[11px] font-bold leading-tight text-slate-500">{st.l}</p>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  data-testid="open-find-game"
                  onClick={() => {
                    stopNarration();
                    setFindOpen(true);
                  }}
                  className="flex items-center gap-3 rounded-2xl bg-violet-600 px-4 py-3 text-left text-white shadow-sm transition hover:bg-violet-700 active:scale-[0.99]"
                >
                  <span className="text-2xl" aria-hidden="true">🎯</span>
                  <span>
                    <span className="block text-sm font-black">{XT.playFind[lang]}</span>
                    <span className="block text-xs font-semibold text-violet-100">{XT.playFindBlurb[lang]}</span>
                  </span>
                </button>
              </div>

              <div className="flex min-w-0 flex-col gap-2">
                <div className="relative h-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white sm:h-[400px]" data-testid="hero-model">
                  <Suspense fallback={<div className="flex h-full items-center justify-center text-sm font-bold text-slate-500">{hb(lang, 'loading3d')}</div>}>
                    <HumanAnatomy3D
                      layer={heroLayer}
                      selectedPartId={null}
                      onSelectPart={openPartFromHero}
                      cameraView="front"
                      cameraCommand={HERO_CAMERA}
                      animationMode={heroLayer === 'organs' ? 'heartbeat' : 'idle'}
                      playing
                      speed={1}
                      stepIndex={0}
                      restartToken={0}
                      labels={partNames}
                      labelMode="off"
                      autoRotate
                      lang={lang}
                    />
                  </Suspense>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-extrabold text-slate-600">{XT.peek[lang]}</span>
                  {(['external', 'skeleton', 'muscular', 'organs'] as AnatomyLayer[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      data-testid={`hero-layer-${l}`}
                      aria-pressed={heroLayer === l}
                      onClick={() => setHeroLayer(l)}
                      className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                        heroLayer === l ? 'bg-sky-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-sky-50'
                      }`}
                    >
                      {LAYER_LABELS[l][lang]}
                    </button>
                  ))}
                </div>
                <p className="text-xs font-semibold text-slate-500">{XT.spinHint[lang]}</p>
              </div>
            </section>

            {/* Eleven topics (A–K); the ones for the child's class come first and are marked */}
            <section>
              <h3 className="mb-3 text-lg font-black text-slate-900">{XT.topicsTitle[lang]}</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="section-cards-grid">
                {[...topics]
                  .sort((x, y) => Number(y.recommended) - Number(x.recommended))
                  .map((t) => {
                    const pct = sectionPercent(progress, t.section);
                    const doneLesson = progress.lessonsRewarded.includes(t.section);
                    const best = progress.quizzes[t.section]?.bestScore;
                    const started = pct > 0 || progress.sectionsVisited.includes(t.section);
                    return (
                      <article
                        key={t.id}
                        data-testid={`topic-card-${t.id}`}
                        className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        style={{ borderTopColor: t.accent, borderTopWidth: 4 }}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span
                              aria-hidden="true"
                              className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl transition group-hover:scale-110 group-hover:rotate-6"
                              style={{ backgroundColor: `${t.accent}1a` }}
                            >
                              {t.emoji}
                            </span>
                            <div className="flex flex-col items-end gap-1">
                              {t.recommended && (
                                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-800" data-testid={`recommended-${t.id}`}>
                                  ★ {XT.recommended[lang]}
                                </span>
                              )}
                              {doneLesson && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                                  <CheckCircle2 className="h-3 w-3" /> {XT.done[lang]}
                                </span>
                              )}
                              {best !== null && best !== undefined && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
                                  <Award className="h-3 w-3" /> {best}/10
                                </span>
                              )}
                            </div>
                          </div>
                          <h4 className="mt-3 text-base font-black text-slate-900">{t.title[lang]}</h4>
                          <p className="mt-1 text-xs font-medium leading-relaxed text-slate-600">{t.blurb[lang]}</p>
                        </div>
                        <div className="mt-3 space-y-2.5">
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t.title[lang]}>
                            <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: t.accent }} />
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openTopic(t)}
                              data-testid={`explore-btn-${t.id}`}
                              className="flex-1 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:opacity-95 active:scale-[0.98]"
                              style={{ backgroundColor: t.accent }}
                            >
                              {started ? XT.continue[lang] : XT.start[lang]}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSection(t.section);
                                setQuizCategory(t.section);
                              }}
                              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
                            >
                              {hb(lang, 'quizTitle')}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
              </div>
            </section>

            {/* Footer Educational Disclaimer & Optional Body Safety Contextual Link */}
            <section className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>{hb(lang, 'medicalDisclaimer')}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600">
                  {syncBadge === 'synced' ? hb(lang, 'syncedServer') : hb(lang, 'offlineSaved')}
                </span>
                {student?.gender === 'girl' && onOpenBodySafety && (
                  <button
                    type="button"
                    onClick={onOpenBodySafety}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-extrabold text-rose-800 hover:bg-rose-100"
                  >
                    {hb(lang, 'bodySafetyLink')}
                  </button>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ===================== QUIZ VIEW ===================== */}
        {quizCategory !== null && (
          <div className="mx-auto max-w-3xl">
            <HumanBodyQuiz
              category={quizCategory}
              categoryTitle={tx(
                SECTION_CARDS.find((c) => c.id === quizCategory)?.title || SECTION_CARDS[0].title,
                lang
              )}
              classNum={classNum}
              lang={lang}
              alreadyRewarded={Boolean(progress.quizzes[quizCategory]?.rewarded)}
              onComplete={handleQuizComplete}
              onClose={() => setQuizCategory(null)}
            />
          </div>
        )}

        {/* ===================== INTERACTIVE EXPLORER WORKSPACE ===================== */}
        {activeSection !== null && quizCategory === null && (
          <div className="space-y-4" data-testid="human-body-workspace">
            {/* Section Tabs */}
            <nav aria-label="Explorer sections" className="flex gap-2 overflow-x-auto pb-1">
              {SECTION_CARDS.map((card) => {
                const active = activeSection === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openSection(card.id)}
                    className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                      active
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {tx(card.title, lang)}
                  </button>
                );
              })}
            </nav>

            {/* Three zones: layer manager (left) · the 3D body (centre) · what is selected (right).
                On phones: the body first, then the layers, then the details. */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[220px_minmax(0,1fr)_380px]">
              {/* CENTRE: THE 3D BODY + CAMERA + ANIMATION */}
              <section className="min-w-0 space-y-3 lg:col-start-1 lg:row-start-1 xl:col-start-2" aria-label={hb(lang, 'cameraLabel')}>
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-sm">
                  <div className="relative h-[62vh] min-h-[420px] w-full max-h-[760px]">
                    <Suspense
                      fallback={
                        <div className="flex h-full w-full items-center justify-center rounded-2xl bg-slate-50 text-sm font-bold text-slate-500">
                          {hb(lang, 'loading3d')}
                        </div>
                      }
                    >
                      <HumanAnatomy3D
                        layer={layer}
                        extraLayers={extraLayers}
                        isolate={isolate}
                        selectedPartId={modelHighlightId}
                        onSelectPart={handleModelSelect}
                        cameraView={cameraView}
                        cameraCommand={cameraCommand}
                        animationMode={animationMode}
                        playing={playing}
                        speed={speed}
                        stepIndex={stepIndex}
                        stepCount={currentAnimationSteps.length}
                        restartToken={restartToken}
                        armFlex={armFlex}
                        labels={partNames}
                        labelMode={labelMode}
                        lang={lang}
                      />
                    </Suspense>
                    {/* Quick camera buttons on the model (thumb-sized on phones) */}
                    <div className="absolute right-3 top-3 flex flex-col gap-1.5">
                      <button type="button" onClick={() => triggerCamera('zoomIn')} aria-label={hb(lang, 'zoomIn')} title={hb(lang, 'zoomIn')} data-testid="stage-zoom-in" className="rounded-xl bg-white/95 p-2.5 text-slate-700 shadow ring-1 ring-slate-200 hover:bg-sky-50">
                        <ZoomIn className="h-5 w-5" />
                      </button>
                      <button type="button" onClick={() => triggerCamera('zoomOut')} aria-label={hb(lang, 'zoomOut')} title={hb(lang, 'zoomOut')} data-testid="stage-zoom-out" className="rounded-xl bg-white/95 p-2.5 text-slate-700 shadow ring-1 ring-slate-200 hover:bg-sky-50">
                        <ZoomOut className="h-5 w-5" />
                      </button>
                      <button type="button" onClick={() => triggerCamera('focus')} aria-label={XT.focusPart[lang]} title={XT.focusPart[lang]} data-testid="stage-focus" className="rounded-xl bg-white/95 p-2.5 text-slate-700 shadow ring-1 ring-slate-200 hover:bg-sky-50">
                        <Eye className="h-5 w-5" />
                      </button>
                      <button type="button" onClick={() => triggerCamera('reset', 'front')} aria-label={hb(lang, 'resetCamera')} title={hb(lang, 'resetCamera')} data-testid="stage-reset" className="rounded-xl bg-white/95 p-2.5 text-slate-700 shadow ring-1 ring-slate-200 hover:bg-sky-50">
                        <RotateCcw className="h-5 w-5" />
                      </button>
                    </div>
                    <p className="pointer-events-none absolute bottom-2 left-3 right-3 text-[10px] font-semibold text-slate-400">{XT.modelHint[lang]}</p>
                  </div>
                </div>

                <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                  {/* Camera Views + Zoom + Reset */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-[11px] font-extrabold uppercase text-slate-500">
                        {hb(lang, 'cameraLabel')}:
                      </span>
                      {(['front', 'back', 'left', 'right'] as CameraView[]).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => triggerCamera('view', v)}
                          data-testid={`cam-btn-${v}`}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                            cameraView === v
                              ? 'bg-slate-900 text-white'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {CAMERA_LABELS[v][lang]}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => triggerCamera('zoomIn')}
                        aria-label={hb(lang, 'zoomIn')}
                        title={hb(lang, 'zoomIn')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <ZoomIn className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerCamera('zoomOut')}
                        aria-label={hb(lang, 'zoomOut')}
                        title={hb(lang, 'zoomOut')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <ZoomOut className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerCamera('reset', 'front')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{hb(lang, 'resetCamera')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Full Animation Controls + Synchronized Caption */}
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-extrabold uppercase text-slate-500">
                          {hb(lang, 'animControls')}:
                        </span>
                        <select
                          aria-label={hb(lang, 'animControls')}
                          value={animationMode}
                          onChange={(e) => {
                            const nextMode = e.target.value as AnimationMode;
                            setAnimationMode(nextMode);
                            setStepIndex(0);
                            setPlaying(true);
                          }}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800"
                        >
                          {(Object.keys(ANIMATION_LABELS) as AnimationMode[]).map((m) => (
                            <option key={m} value={m}>
                              {ANIMATION_LABELS[m][lang]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (playing) {
                              setPlaying(false);
                              setHasPausedOnce(true);
                            } else {
                              setPlaying(true);
                            }
                          }}
                          data-testid="anim-play-pause"
                          className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1 text-xs font-extrabold text-white hover:bg-sky-700"
                        >
                          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                          <span>
                            {playing
                              ? hb(lang, 'pause')
                              : hasPausedOnce
                              ? hb(lang, 'resume')
                              : hb(lang, 'play')}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setStepIndex(0);
                            setRestartToken((t) => t + 1);
                            setPlaying(true);
                          }}
                          title={hb(lang, 'replay')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>{hb(lang, 'replay')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setStepIndex(0);
                            setRestartToken((t) => t + 1);
                            setPlaying(false);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          {hb(lang, 'restart')}
                        </button>

                        <button
                          type="button"
                          onClick={() => setSpeed((s) => (s < 0.8 ? 1.0 : 0.4))}
                          data-testid="anim-speed-btn"
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                            speed < 0.8
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {speed < 0.8 ? hb(lang, 'slowMotion') : hb(lang, 'normalSpeed')}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPlaying(false);
                            setStepIndex((i) => Math.max(0, i - 1));
                          }}
                          aria-label={hb(lang, 'stepBack')}
                          title={hb(lang, 'stepBack')}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPlaying(false);
                            setStepIndex((i) => (i + 1) % Math.max(1, currentAnimationSteps.length));
                          }}
                          aria-label={hb(lang, 'stepForward')}
                          title={hb(lang, 'stepForward')}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Synchronized explanation step banner */}
                    {activeStepCaption && (
                      <div className="rounded-xl border border-sky-100 bg-sky-50/70 px-3 py-2 text-xs font-semibold text-sky-950">
                        {tx(activeStepCaption, lang)}
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* LEFT: LAYER MANAGER */}
              <aside className="space-y-3 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm lg:col-start-1 lg:row-start-2 xl:col-start-1 xl:row-start-1 xl:self-start" data-testid="layer-manager">
                <p className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">{hb(lang, 'layersLabel')}</p>
                <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-1">
                  {ANATOMY_LAYERS.map((l) => {
                    const main = layer === l;
                    const extra = extraLayers.includes(l);
                    return (
                      <li key={l} className={`flex items-center gap-1 rounded-xl border ${main ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white'}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setLayer(l);
                            setExtraLayers((xs) => xs.filter((x) => x !== l));
                          }}
                          data-testid={`layer-btn-${l}`}
                          aria-pressed={main}
                          className={`min-w-0 flex-1 truncate px-2.5 py-2 text-left text-xs font-extrabold ${main ? 'text-sky-800' : 'text-slate-700'}`}
                        >
                          <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: LAYER_DOT[l] }} aria-hidden="true" />
                          {LAYER_LABELS[l][lang]}
                        </button>
                        <button
                          type="button"
                          disabled={main}
                          onClick={() => setExtraLayers((xs) => (xs.includes(l) ? xs.filter((x) => x !== l) : [...xs, l]))}
                          aria-pressed={main || extra}
                          aria-label={`${XT.alsoShow[lang]}: ${LAYER_LABELS[l][lang]}`}
                          title={XT.alsoShow[lang]}
                          data-testid={`layer-eye-${l}`}
                          className={`mr-1 rounded-lg p-1.5 ${main || extra ? 'text-sky-700' : 'text-slate-300 hover:text-slate-500'} disabled:cursor-default`}
                        >
                          {main || extra ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    aria-pressed={isolate}
                    data-testid="isolate-btn"
                    onClick={() => {
                      setIsolate((v) => !v);
                      triggerCamera('focus');
                    }}
                    className={`w-full rounded-xl px-3 py-2 text-xs font-extrabold ${isolate ? 'bg-violet-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
                  >
                    {isolate ? XT.showAll[lang] : XT.isolate[lang]}
                  </button>
                  <button
                    type="button"
                    data-testid="complete-body-btn"
                    onClick={() => {
                      setIsolate(false);
                      setExtraLayers([]);
                      setLayer('external');
                      triggerCamera('reset', 'front');
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
                  >
                    {XT.completeBody[lang]}
                  </button>
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <p className="mb-1.5 px-1 text-[11px] font-extrabold uppercase text-slate-500">{XT.showLabels[lang]}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['off', 'selected', 'all'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={labelMode === m}
                        data-testid={`labels-${m}`}
                        onClick={() => setLabelMode(m)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                          labelMode === m ? 'bg-violet-600 text-white shadow-sm' : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {m === 'off' ? XT.labelsOff[lang] : m === 'selected' ? XT.labelsSelected[lang] : XT.labelsAll[lang]}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>

              {/* RIGHT: WHAT IS SELECTED + ACCESSIBLE TEXT INDEX */}
              <section className="min-w-0 space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 xl:col-start-3 xl:row-span-1">
                {structureCard}
                {/* Main Detail Card */}
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm" data-testid="anatomy-detail-card">
                  {/* === EXTERNAL BODY PART DETAIL === */}
                  {activeSection === 'external' && (
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700">
                            {tx(BAND_META[band].label, lang)} · {selectedExternal.regionGroup}
                          </span>
                          <h2 className="text-2xl font-black text-slate-900">
                            {tx(selectedExternal.name, lang)}
                          </h2>
                          <p className="text-xs font-semibold text-slate-500">
                            /{selectedExternal.pronunciation}/
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speaking
                              ? stopNarration()
                              : speakExplanation(
                                  `${tx(selectedExternal.name, lang)}. ${bandTx(selectedExternal.explanation, band, lang)}`
                                )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-800 hover:bg-sky-100"
                        >
                          {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          {speaking ? hb(lang, 'stopAudio') : hb(lang, 'listen')}
                        </button>
                      </div>

                      {captionText && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">
                          <span className="font-extrabold text-slate-900">{hb(lang, 'captions')}: </span>
                          {captionText}
                        </div>
                      )}

                      <div className="rounded-2xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800">
                        <p className="font-semibold">{bandTx(selectedExternal.explanation, band, lang)}</p>
                      </div>

                      <dl className="space-y-2 text-xs">
                        <div>
                          <dt className="font-extrabold text-slate-500">{hb(lang, 'location')}</dt>
                          <dd className="font-semibold text-slate-800">{tx(selectedExternal.location, lang)}</dd>
                        </div>
                        <div>
                          <dt className="font-extrabold text-slate-500">{hb(lang, 'function')}</dt>
                          <dd className="font-semibold text-slate-800">{tx(selectedExternal.functionSummary, lang)}</dd>
                        </div>
                        <div>
                          <dt className="font-extrabold text-slate-500">{hb(lang, 'example')}</dt>
                          <dd className="font-semibold text-slate-800">{tx(selectedExternal.example, lang)}</dd>
                        </div>
                      </dl>

                      <InlineQuickCheck
                        question={selectedExternal.checkQuestion}
                        lang={lang}
                        itemKey={selectedExternal.id}
                      />
                    </div>
                  )}

                  {/* === INTERNAL ORGAN DETAIL === */}
                  {activeSection === 'organs' && (
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                            {tx(BAND_META[band].label, lang)} · {LAYER_LABELS[selectedOrgan.layer][lang]}
                          </span>
                          <h2 className="text-2xl font-black text-slate-900">
                            {tx(selectedOrgan.name, lang)}
                          </h2>
                          <p className="text-xs font-semibold text-slate-500">/{selectedOrgan.pronunciation}/</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speaking
                              ? stopNarration()
                              : speakExplanation(
                                  `${tx(selectedOrgan.name, lang)}. ${bandTx(selectedOrgan.howItWorks, band, lang)}`
                                )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-800 hover:bg-rose-100"
                        >
                          {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          {speaking ? hb(lang, 'stopAudio') : hb(lang, 'listen')}
                        </button>
                      </div>

                      <div className="rounded-2xl bg-rose-50/60 p-3.5 text-sm leading-relaxed text-slate-800">
                        <p className="font-semibold">{bandTx(selectedOrgan.howItWorks, band, lang)}</p>
                      </div>

                      <dl className="space-y-2 text-xs">
                        <div>
                          <dt className="font-extrabold text-slate-500">{hb(lang, 'location')}</dt>
                          <dd className="font-semibold text-slate-800">{tx(selectedOrgan.location, lang)}</dd>
                        </div>
                        <div>
                          <dt className="font-extrabold text-slate-500">{hb(lang, 'function')}</dt>
                          <dd className="font-semibold text-slate-800">{tx(selectedOrgan.mainFunction, lang)}</dd>
                        </div>
                        {selectedOrgan.analogy && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 font-semibold text-amber-950">
                            {tx(selectedOrgan.analogy, lang)}
                          </div>
                        )}
                      </dl>

                      <div>
                        <p className="text-xs font-extrabold text-slate-500">{hb(lang, 'facts')}</p>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs font-medium text-slate-700">
                          {selectedOrgan.facts.map((f, i) => (
                            <li key={i}>{tx(f, lang)}</li>
                          ))}
                        </ul>
                      </div>

                      <InlineQuickCheck
                        question={selectedOrgan.checkQuestion}
                        lang={lang}
                        itemKey={selectedOrgan.id}
                      />
                    </div>
                  )}

                  {/* === SKELETON & MUSCLES DETAIL === */}
                  {activeSection === 'skeleton' && (
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                            {selectedSkel.kind.toUpperCase()} · {tx(BAND_META[band].label, lang)}
                          </span>
                          <h2 className="text-xl font-black text-slate-900">{tx(selectedSkel.name, lang)}</h2>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speaking
                              ? stopNarration()
                              : speakExplanation(
                                  `${tx(selectedSkel.name, lang)}. ${bandTx(selectedSkel.explanation, band, lang)}`
                                )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-900"
                        >
                          {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          {speaking ? hb(lang, 'stopAudio') : hb(lang, 'listen')}
                        </button>
                      </div>

                      <p className="rounded-2xl bg-slate-50 p-3.5 text-sm font-semibold leading-relaxed text-slate-800">
                        {bandTx(selectedSkel.explanation, band, lang)}
                      </p>

                      <dl className="space-y-2 text-xs">
                        <div>
                          <dt className="font-extrabold text-slate-500">{hb(lang, 'location')}</dt>
                          <dd className="font-semibold text-slate-800">{tx(selectedSkel.location, lang)}</dd>
                        </div>
                        <div>
                          <dt className="font-extrabold text-slate-500">{hb(lang, 'function')}</dt>
                          <dd className="font-semibold text-slate-800">{tx(selectedSkel.role, lang)}</dd>
                        </div>
                        <div>
                          <dt className="font-extrabold text-slate-500">{hb(lang, 'movementDemo')}</dt>
                          <dd className="font-semibold text-slate-800">{tx(selectedSkel.movementConnection, lang)}</dd>
                        </div>
                      </dl>

                      <MuscleMovementDemo
                        armFlex={armFlex}
                        onChangeArmFlex={(v) => {
                          setArmFlex(v);
                          setAnimationMode('muscle');
                        }}
                        lang={lang}
                        onCompleteActivity={() => handleCompleteActivity('skeleton_arm_flex')}
                      />
                    </div>
                  )}

                  {/* === BODY SYSTEMS DETAIL === */}
                  {activeSection === 'systems' && (
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-violet-700">
                            {tx(BAND_META[band].label, lang)}
                          </span>
                          <h2 className="text-xl font-black text-slate-900">{tx(selectedSystem.name, lang)}</h2>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speaking
                              ? stopNarration()
                              : speakExplanation(
                                  `${tx(selectedSystem.name, lang)}. ${bandTx(selectedSystem.explanation, band, lang)}`
                                )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-extrabold text-violet-900"
                        >
                          {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          {speaking ? hb(lang, 'stopAudio') : hb(lang, 'listen')}
                        </button>
                      </div>

                      <p className="rounded-2xl bg-violet-50/60 p-3.5 text-sm font-semibold leading-relaxed text-slate-800">
                        {bandTx(selectedSystem.explanation, band, lang)}
                      </p>

                      <div>
                        <p className="text-xs font-extrabold text-slate-500">{hb(lang, 'stepByStep')}</p>
                        <ol className="mt-1 space-y-1 text-xs font-semibold text-slate-700">
                          {selectedSystem.steps.map((st, i) => (
                            <li key={i} className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                              {tx(st, lang)}
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div>
                        <p className="text-xs font-extrabold text-slate-500">{hb(lang, 'interactions')}</p>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs font-medium text-slate-700">
                          {selectedSystem.interactions.map((intx, i) => (
                            <li key={i}>{tx(intx, lang)}</li>
                          ))}
                        </ul>
                      </div>

                      <SystemOrderActivity
                        system={selectedSystem}
                        lang={lang}
                        onSuccess={() => {
                          handleMarkStudied('systems', selectedSystem.id);
                          handleCompleteActivity(`system_order_${selectedSystem.id}`);
                        }}
                      />
                    </div>
                  )}

                  {/* === FIVE SENSES DETAIL === */}
                  {activeSection === 'senses' && (
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                            {tx(selectedSense.organName, lang)}
                          </span>
                          <h2 className="text-xl font-black text-slate-900">
                            {tx(selectedSense.senseName, lang)} — {tx(selectedSense.organName, lang)}
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speaking
                              ? stopNarration()
                              : speakExplanation(
                                  `${tx(selectedSense.senseName, lang)}. ${bandTx(selectedSense.howItHelps, band, lang)}`
                                )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-900"
                        >
                          {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          {speaking ? hb(lang, 'stopAudio') : hb(lang, 'listen')}
                        </button>
                      </div>

                      <p className="rounded-2xl bg-emerald-50/60 p-3.5 text-sm font-semibold leading-relaxed text-slate-800">
                        {bandTx(selectedSense.howItHelps, band, lang)}
                      </p>

                      <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
                        {tx(selectedSense.environmentDemo, lang)}
                      </p>

                      <SenseScenarioActivity
                        sense={selectedSense}
                        lang={lang}
                        onSuccess={() => {
                          handleMarkStudied('senses', selectedSense.id);
                          handleCompleteActivity(`sense_scenario_${selectedSense.id}`);
                        }}
                      />

                      <p className="text-[11px] font-medium text-slate-500">
                        {tx(selectedSense.accessibilityNote, lang)}
                      </p>
                    </div>
                  )}

                  {/* === HEALTH & BODY CARE DETAIL === */}
                  {activeSection === 'health' && (
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
                            {tx(BAND_META[band].label, lang)}
                          </span>
                          <h2 className="text-xl font-black text-slate-900">{tx(selectedHealth.title, lang)}</h2>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speaking
                              ? stopNarration()
                              : speakExplanation(
                                  `${tx(selectedHealth.title, lang)}. ${bandTx(selectedHealth.explanation, band, lang)}`
                                )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-900"
                        >
                          {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          {speaking ? hb(lang, 'stopAudio') : hb(lang, 'listen')}
                        </button>
                      </div>

                      <p className="rounded-2xl bg-teal-50/60 p-3.5 text-sm font-semibold leading-relaxed text-slate-800">
                        {bandTx(selectedHealth.explanation, band, lang)}
                      </p>

                      <p className="text-xs font-semibold text-slate-700">
                        {tx(selectedHealth.scienceReason, lang)}
                      </p>

                      <HealthHabitChecklist
                        topic={selectedHealth}
                        lang={lang}
                        onAllChecked={() => {
                          handleMarkStudied('health', selectedHealth.id);
                          handleCompleteActivity(`health_habits_${selectedHealth.id}`);
                        }}
                      />
                    </div>
                  )}

                  {/* Study / Complete Lesson / Quiz Action Bar */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                    {(() => {
                      const activeId =
                        activeSection === 'external'
                          ? selectedExternal.id
                          : activeSection === 'organs'
                          ? selectedOrgan.id
                          : activeSection === 'skeleton'
                          ? selectedSkel.id
                          : activeSection === 'systems'
                          ? selectedSystem.id
                          : activeSection === 'senses'
                          ? selectedSense.id
                          : selectedHealth.id;
                      const studied = isItemStudied(activeSection, activeId);
                      const lessonDone = progress.lessonsRewarded.includes(activeSection);
                      return (
                        <>
                          <button
                            type="button"
                            onClick={() => handleMarkStudied(activeSection, activeId)}
                            data-testid="mark-studied-btn"
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                              studied
                                ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                                : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {studied ? hb(lang, 'studied') : hb(lang, 'markStudied')}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCompleteSectionLesson(activeSection)}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                              lessonDone
                                ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                : 'border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100'
                            }`}
                          >
                            <Sparkles className="h-4 w-4" />
                            {lessonDone ? hb(lang, 'sectionCompleted') : hb(lang, 'completeSection')}
                          </button>

                          <button
                            type="button"
                            onClick={() => setQuizCategory(activeSection)}
                            data-testid="launch-quiz-btn"
                            className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-sky-700"
                          >
                            <BookOpen className="h-4 w-4" />
                            {hb(lang, 'takeQuiz')}
                          </button>
                        </>
                      );
                    })()}
                  </div>

                  {/* Source footnote (honest review status) */}
                  <p className="mt-3 text-[11px] font-medium text-slate-400">
                    {hb(lang, 'reviewedSource')} (v{progress.contentVersion})
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-slate-400" data-testid="model-credit">
                    {XT.modelCredit[lang]}: {ANATOMY_ATTRIBUTION}
                  </p>
                </div>

                {/* Accessible Text Index List (Keyboard & Non-3D Navigation) */}
                <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm" data-testid="anatomy-text-index">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      {hb(lang, 'partsListLabel')}
                    </h3>
                    <span className="text-xs font-bold text-sky-700">
                      {studiedCountForSection(progress, activeSection)} / {totalItemsForSection(activeSection)}
                    </span>
                  </div>

                  <div className="grid max-h-60 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3">
                    {activeSection === 'external' &&
                      EXTERNAL_BODY_PARTS.map((p) => {
                        const active = selectedExternal.id === p.id;
                        const done = isItemStudied('external', p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedPartId(p.id);
                              setLayer('external');
                              triggerCamera('view', p.cameraView);
                              if (p.animationMode) setAnimationMode(p.animationMode);
                            }}
                            className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                              active
                                ? 'border-sky-600 bg-sky-50 text-sky-950'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{tx(p.name, lang)}</span>
                            {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                          </button>
                        );
                      })}

                    {activeSection === 'organs' &&
                      INTERNAL_ORGANS.map((o) => {
                        const active = selectedOrgan.id === o.id;
                        const done = isItemStudied('organs', o.id);
                        return (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => {
                              setSelectedPartId(o.id);
                              setLayer(o.layer);
                              setAnimationMode(o.animationMode);
                              setStepIndex(0);
                            }}
                            className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                              active
                                ? 'border-rose-600 bg-rose-50 text-rose-950'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{tx(o.name, lang)}</span>
                            {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                          </button>
                        );
                      })}

                    {activeSection === 'skeleton' &&
                      SKELETON_MUSCLE_ITEMS.map((item) => {
                        const active = selectedSkel.id === item.id;
                        const done = isItemStudied('skeleton', item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSelectedPartId(item.id);
                              setLayer(item.layer);
                              setAnimationMode(item.animationMode);
                            }}
                            className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                              active
                                ? 'border-amber-600 bg-amber-50 text-amber-950'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{tx(item.name, lang)}</span>
                            {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                          </button>
                        );
                      })}

                    {activeSection === 'systems' &&
                      BODY_SYSTEMS.map((sys) => {
                        const active = selectedSystem.id === sys.id;
                        const done = isItemStudied('systems', sys.id);
                        return (
                          <button
                            key={sys.id}
                            type="button"
                            onClick={() => {
                              setSelectedPartId(sys.id);
                              setLayer(sys.layer);
                              setAnimationMode(sys.animationMode);
                              setStepIndex(0);
                            }}
                            className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                              active
                                ? 'border-violet-600 bg-violet-50 text-violet-950'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{tx(sys.name, lang)}</span>
                            {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                          </button>
                        );
                      })}

                    {activeSection === 'senses' &&
                      FIVE_SENSES.map((sense) => {
                        const active = selectedSense.id === sense.id;
                        const done = isItemStudied('senses', sense.id);
                        return (
                          <button
                            key={sense.id}
                            type="button"
                            onClick={() => {
                              setSelectedPartId(sense.id);
                              setLayer('external');
                              setAnimationMode('nervous');
                            }}
                            className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                              active
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{tx(sense.senseName, lang)}</span>
                            {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                          </button>
                        );
                      })}

                    {activeSection === 'health' &&
                      HEALTH_TOPICS.map((topic) => {
                        const active = selectedHealth.id === topic.id;
                        const done = isItemStudied('health', topic.id);
                        return (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => {
                              setSelectedPartId(topic.id);
                              setLayer('external');
                            }}
                            className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                              active
                                ? 'border-teal-600 bg-teal-50 text-teal-950'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{tx(topic.title, lang)}</span>
                            {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                          </button>
                        );
                      })}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HumanBodyPage;
