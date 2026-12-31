import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, BookA, ChevronRight, Dumbbell, Sparkles } from 'lucide-react';
import { Student } from '../../types';
import { t } from '../../data/uiStrings';
import { et } from '../../data/exercises/exerciseStrings';
import { hb } from '../../data/humanBody/strings';
import { gs } from '../../data/geography/strings';
import { ds } from '../../data/diary/strings';
import { st } from '../../data/space/strings';
import { ct } from '../../data/creative/strings';
import { kidPrefs, say, uiLangOf } from '../../services/kidPrefs';
import { soundEffects } from '../../services/soundEffects';
import { AskMitra } from '../AskMitra';
import { LanguageSwitch, SayButton } from '../easy/EasyBits';
import { HumanBodyIcon } from '../humanBody/HumanBodyIcon';
import { GlobeIcon } from '../geography/GlobeIcon';
import { DiaryIcon } from '../diary/diaryBits';
import { PaletteIcon, PlanetIcon } from '../space/SpaceIcon';

interface MultimodalFeaturesPageProps {
  student: Student;
  onBack: () => void;
  onOpenWordDictionary: () => void;
  onOpenExercises: () => void;
  onOpenHumanBody: () => void;
  onOpenGeography: () => void;
  onOpenDiary: () => void;
  onOpenSpace: () => void;
  onOpenCreative: () => void;
}

interface FeatureCardItem {
  id: string;
  testId: string;
  title: string;
  description: string;
  actionLabel: string;
  badge: string;
  gradient: string;
  border: string;
  accentText: string;
  iconBg: string;
  ringColor: string;
  icon: React.ReactNode;
  sayText: string;
  onOpen: () => void;
}

export const MultimodalFeaturesPage: React.FC<MultimodalFeaturesPageProps> = ({
  student,
  onBack,
  onOpenWordDictionary,
  onOpenExercises,
  onOpenHumanBody,
  onOpenGeography,
  onOpenDiary,
  onOpenSpace,
  onOpenCreative,
}) => {
  const lang = uiLangOf(student);

  const launch = (label: string, go: () => void) => {
    soundEffects.playWordPop();
    say(label, lang);
    go();
  };

  const features: FeatureCardItem[] = [
    {
      id: 'mm-word-dictionary',
      testId: 'mm-card-word-dictionary',
      title: t(lang, 'wordDictionary'),
      description: t(lang, 'wordDictionarySay'),
      actionLabel: 'Open dictionary',
      badge: 'Cat · Dog · Cow',
      gradient: 'from-sky-50 via-white to-cyan-50',
      border: 'border-sky-200 hover:border-sky-400',
      accentText: 'text-sky-700',
      iconBg: 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-sky-200',
      ringColor: 'focus-visible:outline-sky-300',
      icon: <BookA className="h-8 w-8" strokeWidth={2.3} />,
      sayText: `${t(lang, 'wordDictionary')}. ${t(lang, 'wordDictionarySay')}`,
      onOpen: onOpenWordDictionary,
    },
    {
      id: 'mm-exercises',
      testId: 'mm-card-exercises',
      title: et(lang, 'exercises'),
      description: et(lang, 'exercisesSay'),
      actionLabel: et(lang, 'start'),
      badge: `${et(lang, 'yoga')} · ${et(lang, 'karate')}`,
      gradient: 'from-emerald-50 via-white to-teal-50',
      border: 'border-emerald-200 hover:border-emerald-400',
      accentText: 'text-emerald-700',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-emerald-200',
      ringColor: 'focus-visible:outline-emerald-300',
      icon: <Dumbbell className="h-8 w-8" strokeWidth={2.3} />,
      sayText: `${et(lang, 'exercises')}. ${et(lang, 'exercisesSay')}`,
      onOpen: onOpenExercises,
    },
    {
      id: 'mm-human-body',
      testId: 'mm-card-human-body',
      title: hb(lang, 'tooltip'),
      description: hb(lang, 'pageSubtitle'),
      actionLabel: hb(lang, 'explore'),
      badge: '3D Explorer',
      gradient: 'from-rose-50 via-white to-sky-50',
      border: 'border-rose-200 hover:border-rose-400',
      accentText: 'text-rose-700',
      iconBg: 'bg-gradient-to-br from-rose-100 to-sky-100 shadow-rose-100',
      ringColor: 'focus-visible:outline-rose-300',
      icon: <HumanBodyIcon size={44} />,
      sayText: `${hb(lang, 'tooltip')}. ${hb(lang, 'pageSubtitle')}`,
      onOpen: onOpenHumanBody,
    },
    {
      id: 'mm-explore-maps',
      testId: 'mm-card-explore-maps',
      title: gs(lang, 'tooltip'),
      description: gs(lang, 'subtitle'),
      actionLabel: 'Explore maps',
      badge: 'World · India · AP',
      gradient: 'from-blue-50 via-white to-indigo-50',
      border: 'border-indigo-200 hover:border-indigo-400',
      accentText: 'text-indigo-700',
      iconBg: 'bg-gradient-to-br from-blue-100 to-indigo-100 shadow-indigo-100',
      ringColor: 'focus-visible:outline-indigo-300',
      icon: <GlobeIcon className="h-11 w-11" />,
      sayText: `${gs(lang, 'tooltip')}. ${gs(lang, 'subtitle')}`,
      onOpen: onOpenGeography,
    },
    {
      id: 'mm-diary',
      testId: 'mm-card-diary',
      title: ds(lang, 'cardTitle'),
      description: ds(lang, 'cardSay'),
      actionLabel: 'Open diary',
      badge: 'Private Journal',
      gradient: 'from-amber-50 via-white to-orange-50',
      border: 'border-amber-200 hover:border-amber-400',
      accentText: 'text-amber-700',
      iconBg: 'bg-gradient-to-br from-amber-100 to-orange-100 shadow-amber-100',
      ringColor: 'focus-visible:outline-amber-300',
      icon: <DiaryIcon className="h-11 w-11" />,
      sayText: `${ds(lang, 'cardTitle')}. ${ds(lang, 'cardSay')}`,
      onOpen: onOpenDiary,
    },
    {
      id: 'mm-space',
      testId: 'mm-card-space',
      title: st(lang, 'title'),
      description: st(lang, 'cardText'),
      actionLabel: 'Launch explorer',
      badge: 'Planets · Stars',
      gradient: 'from-indigo-50 via-white to-violet-50',
      border: 'border-violet-200 hover:border-violet-400',
      accentText: 'text-violet-700',
      iconBg: 'bg-gradient-to-br from-indigo-100 to-violet-100 shadow-violet-100',
      ringColor: 'focus-visible:outline-violet-300',
      icon: <PlanetIcon className="h-11 w-11" />,
      sayText: `${st(lang, 'title')}. ${st(lang, 'cardText')}`,
      onOpen: onOpenSpace,
    },
    {
      id: 'mm-creative',
      testId: 'mm-card-creative',
      title: ct(lang, 'title'),
      description: ct(lang, 'cardText'),
      actionLabel: 'Create now',
      badge: 'Draw · Paint · Write',
      gradient: 'from-pink-50 via-white to-amber-50',
      border: 'border-pink-200 hover:border-pink-400',
      accentText: 'text-pink-700',
      iconBg: 'bg-gradient-to-br from-pink-100 to-amber-100 shadow-pink-100',
      ringColor: 'focus-visible:outline-pink-300',
      icon: <PaletteIcon className="h-11 w-11" />,
      sayText: `${ct(lang, 'title')}. ${ct(lang, 'cardText')}`,
      onOpen: onOpenCreative,
    },
  ];

  return (
    <div
      id="multimodal-features-page"
      className="min-h-screen bg-gradient-to-b from-sky-50 via-amber-50/40 to-white pb-20"
    >
      <AskMitra context={{ kind: 'home', title: t(lang, 'multimodalFeatures'), language: lang }} />

      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-2.5 flex flex-wrap items-center gap-1.5 text-xs font-bold text-stone-500">
          <button
            type="button"
            onClick={onBack}
            className="rounded-md px-1.5 py-0.5 transition-colors hover:bg-white hover:text-stone-900"
          >
            {t(lang, 'home')}
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
          <span className="font-black text-stone-900" aria-current="page">
            {t(lang, 'multimodalFeatures')}
          </span>
        </nav>

        {/* Page header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="btn-multimodal-back"
              onClick={onBack}
              className="btn-3d inline-flex items-center gap-1.5 border-2 border-stone-200 bg-white px-3.5 py-2 text-sm font-black text-stone-700 hover:border-stone-300"
            >
              <ArrowLeft className="h-4 w-4" />
              {t(lang, 'back')}
            </button>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm">
                  <Sparkles className="h-5 w-5" />
                </span>
                {t(lang, 'multimodalFeatures')}
              </h1>
            </div>
          </div>

          <LanguageSwitch id="multimodal-language" lang={lang} onChange={(l) => kidPrefs.setLanguage(l)} />
        </div>

        {/* Shakthi Mitra welcome strip */}
        <div className="mt-4 flex items-center gap-3.5 rounded-3xl border-2 border-amber-200 bg-white/95 px-4 py-3 shadow-sm sm:px-5">
          <motion.img
            src="/shakthi-face-256.png"
            alt="Shakthi Mitra"
            className="h-12 w-12 shrink-0 rounded-full bg-amber-50 object-contain p-1 shadow-sm sm:h-14 sm:w-14"
            animate={{ rotate: [0, -4, 4, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 2.5 }}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-black text-stone-900 sm:text-base">
              Pick any learning studio to start exploring!
            </p>
            <p className="mt-0.5 text-xs font-semibold text-stone-600 sm:text-sm">
              {t(lang, 'multimodalFeaturesSay')}
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-1.5 rounded-2xl bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-800 sm:inline-flex">
            {features.length} Modules
          </div>
        </div>

        {/* Feature Cards Grid */}
        <section
          aria-label={t(lang, 'multimodalFeatures')}
          className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: index * 0.04 }}
              whileHover={{ y: -6, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="group relative flex"
            >
              <button
                id={feature.id}
                data-testid={feature.testId}
                type="button"
                onClick={() => launch(feature.title, feature.onOpen)}
                className={`card-3d flex w-full flex-col rounded-3xl border-2 bg-gradient-to-br p-4 text-left transition-all duration-200 hover:shadow-xl focus-visible:outline focus-visible:outline-4 ${feature.gradient} ${feature.border} ${feature.ringColor}`}
              >
                <div className="flex items-start justify-between gap-2 pr-10">
                  <span
                    aria-hidden="true"
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-md transition-transform duration-200 group-hover:scale-105 group-hover:rotate-1 ${feature.iconBg}`}
                  >
                    {feature.icon}
                  </span>
                  <span className={`rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-black tracking-wide shadow-sm ${feature.accentText}`}>
                    {feature.badge}
                  </span>
                </div>

                <h2 className="mt-3 text-base font-black leading-snug text-stone-900 sm:text-lg">
                  {feature.title}
                </h2>

                <p className="mt-1 flex-1 text-xs font-semibold leading-relaxed text-stone-600">
                  {feature.description}
                </p>

                <div className={`mt-3 flex items-center justify-between border-t border-stone-200/70 pt-2.5 text-xs font-black ${feature.accentText}`}>
                  <span>{feature.actionLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>

              <SayButton
                text={feature.sayText}
                lang={lang}
                className="absolute right-3 top-3.5 opacity-90 transition-opacity hover:opacity-100"
              />
            </motion.div>
          ))}
        </section>
      </div>
    </div>
  );
};
