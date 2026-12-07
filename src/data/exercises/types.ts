// Exercises (Yoga + Karate) — shared types for the browser and the server.
// The catalogue itself is built in catalogue.ts from the authored step
// libraries (yogaLibrary.ts, karateLibrary.ts); nothing here is per-school data.
import type { UiLang } from '../uiStrings';

export type ExerciseModule = 'yoga' | 'karate';
export const EXERCISE_MODULES: ExerciseModule[] = ['yoga', 'karate'];
export const isExerciseModule = (x: unknown): x is ExerciseModule => x === 'yoga' || x === 'karate';

export type ExerciseLevel = 'beginner' | 'intermediate' | 'advanced';
export const EXERCISE_LEVELS: ExerciseLevel[] = ['beginner', 'intermediate', 'advanced'];
export const isExerciseLevel = (x: unknown): x is ExerciseLevel => EXERCISE_LEVELS.includes(x as ExerciseLevel);

/** Classes 1-3, 4-7 and 8-10: how much is explained, how long, how many. */
export type AgeBand = 'early' | 'middle' | 'senior';

/** A line in English, Telugu and Hindi (the app's three languages). */
export type Text = Record<UiLang, string>;
export const L = (English: string, Telugu: string, Hindi: string): Text => ({ English, Telugu, Hindi });
/** The line in the child's language, English when that one is empty. */
export const tx = (text: Text | undefined, lang: UiLang | undefined): string =>
  (text && ((lang && text[lang]) || text.English)) || '';

/** How a step is demonstrated by the cartoon instructor (pose ids from poses.ts). */
export interface StepDemo {
  start: string;
  action: string;
  end: string;
  framing?: 'wide' | 'medium' | 'close';
  /** A movement arrow in figure coordinates (0-200 viewBox), shown during the action. */
  arrow?: { from: [number, number]; to: [number, number] };
}

/** One authored step of a theme (supported = the easier version, used for beginners). */
export interface LibraryStep {
  text: Text;
  supported?: Text;
  demo: StepDemo;
  supportedDemo?: StepDemo;
  /** The step is held for the episode's breath count / repeated for its rep count. */
  hold?: 'breaths' | 'reps';
}

/** One of the ten core themes of a module (e.g. Tree Pose, Front Kick). */
export interface ExerciseTheme {
  id: string;
  module: ExerciseModule;
  /** 1-10, the order of the ten core exercises / lessons. */
  core: number;
  name: Text;
  intro: Text;
  /** A "why it helps" line for Class 4+ (no medical claims). */
  why: Text;
  goal: Text;
  breathing: Text;
  mistake: Text;
  safety: Text;
  modification: Text;
  steps: LibraryStep[];
  /** Age bands that may get this theme at all (others never see it). */
  bands: AgeBand[];
  /** In these bands only the supported version is ever used. */
  supportedOnlyIn?: AgeBand[];
  /** Not before this level (moves that build on simpler ones). Default beginner. */
  minLevel?: ExerciseLevel;
  /** Breathing or calming practice (counts as a rest move when flows are built). */
  calm?: boolean;
  equipment: Text;
}

/** single = one move taught; pair = two learned moves; flow = three or more joined. */
export type EpisodeKind = 'single' | 'pair' | 'flow';

export interface EpisodeStep {
  id: string;
  text: Text;
  demo: StepDemo;
  /** e.g. 4 (breaths to hold) or 5 (repetitions). */
  count?: { kind: 'breaths' | 'reps'; n: number };
}

export type Supervision = 'self' | 'adult' | 'instructor';

export interface ExerciseEpisode {
  id: string;
  module: ExerciseModule;
  grade: string;
  classNum: number;
  band: AgeBand;
  /** 1-50 within the class. */
  number: number;
  level: ExerciseLevel;
  kind: EpisodeKind;
  /** Theme ids, in the order practised. */
  themes: string[];
  variant: 'supported' | 'standard';
  title: Text;
  intro: Text;
  /** The class's focus for the year (classFocus.ts), e.g. "Animal Friends". */
  classFocus: Text;
  /** A lesson only this class has (classLessons.ts). */
  classOnly?: boolean;
  why?: Text;
  objectives: Text[];
  equipment: Text;
  minutes: number;
  breaths: number;
  reps: number;
  warmup: EpisodeStep;
  steps: EpisodeStep[];
  cooldown: EpisodeStep;
  breathing: Text[];
  mistakes: Text[];
  safety: Text[];
  modifications: Text[];
  completion: Text;
  supervision: Supervision;
  /** A teacher should see this child practise before it counts as verified. */
  teacherReview: boolean;
  media: ExerciseMedia;
  /** Set when an admin override changed this episode (exerciseContent). */
  edited?: boolean;
  /** Classes of the age band, and the typical ages of this class (not a child's verified age). */
  ageRange: { classes: [number, number]; typicalYears: [number, number] };
  /** The reusable animation clips (start → action → end) its steps use; see animationAssets.ts. */
  animationAssetIds: string[];
  /** Instructor presentations offered (same lesson for both). */
  instructorOptions: string[];
  /** Captions are the steps' own text (built in); no separate caption file. */
  captionRef: string;
  /** No recorded voice-over exists: the player reads the text aloud with the app's voice. */
  audioRef: string | null;
}

/** Media references only: no real video/animation exists until an admin adds one. */
export interface ExerciseMedia {
  assetId: string;
  /** https URL of an approved video/Lottie, or null (the built-in cartoon is shown). */
  videoUrl: string | null;
  lottieUrl: string | null;
  posterUrl: string | null;
}

export type ProgressStatus = 'not_started' | 'in_progress' | 'viewed' | 'practice_completed' | 'teacher_verified';
export const PROGRESS_STATUSES: ProgressStatus[] = ['not_started', 'in_progress', 'viewed', 'practice_completed', 'teacher_verified'];

export interface EpisodeProgress {
  episodeId: string;
  module: ExerciseModule;
  level: ExerciseLevel;
  status: ProgressStatus;
  /** Last step reached (0 = warm-up … steps+1 = cool-down). */
  step: number;
  totalSteps: number;
  startedAt?: string;
  viewedAt?: string | null;
  practicedAt?: string | null;
  verifiedAt?: string | null;
  verifiedBy?: string | null;
  updatedAt?: string;
  /** Seconds spent in the player (summed, capped per save). */
  seconds?: number;
}

/** Levels a teacher has opened for one child, per module. */
export type Suitability = Partial<Record<ExerciseModule, ExerciseLevel[]>>;

export type InstructorId = 'tara' | 'veer';
export const INSTRUCTOR_IDS: InstructorId[] = ['tara', 'veer'];
export const isInstructorId = (x: unknown): x is InstructorId => x === 'tara' || x === 'veer';
