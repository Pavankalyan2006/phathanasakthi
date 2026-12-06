// Curriculum review and publication of Exercises episodes (shared by the
// browser and the server, unit tested in review.test.ts).
//
// Every built-in episode starts as "awaiting review" and unpublished: the text
// was written for this app, but no qualified yoga/PE or karate instructor has
// checked it. Children see an episode only once a superadmin has recorded an
// instructor's approval (name + safety statement) AND published it. Approving
// never publishes by itself; changes requested or unpublishing hides it again.
// Staff (teachers, headmasters, superadmin) may preview every episode.
// Stored in Firestore as exerciseReviews/{episodeId}; every action also goes to
// exerciseContentAudit.

export type ReviewStatus = 'awaiting_review' | 'approved' | 'changes_requested';
export const REVIEW_STATUSES: ReviewStatus[] = ['awaiting_review', 'approved', 'changes_requested'];
export type ReviewAction = 'approve' | 'request_changes' | 'publish' | 'unpublish' | 'reset';
export const REVIEW_ACTIONS: ReviewAction[] = ['approve', 'request_changes', 'publish', 'unpublish', 'reset'];

export interface EpisodeReview {
  episodeId: string;
  status: ReviewStatus;
  published: boolean;
  /** The qualified person who checked the episode (as typed by the superadmin). */
  reviewedBy?: string;
  /** Their role / qualification, e.g. "Certified yoga teacher, 8 years with children". */
  qualification?: string;
  /** What changes were asked for (changes_requested). */
  note?: string;
  reviewedAt?: string;
  publishedAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  version: number;
}

export interface ReviewRequest {
  action: ReviewAction;
  reviewedBy?: unknown;
  qualification?: unknown;
  note?: unknown;
  /** The superadmin confirms the reviewer checked every step, the safety lines and the age suitability. */
  confirmSafety?: unknown;
}

export const DEFAULT_REVIEW = (episodeId: string): EpisodeReview => ({ episodeId, status: 'awaiting_review', published: false, version: 0 });

export const reviewOf = (reviews: Record<string, EpisodeReview | undefined> | Map<string, EpisodeReview>, episodeId: string): EpisodeReview => {
  const r = reviews instanceof Map ? reviews.get(episodeId) : reviews[episodeId];
  return r ? { ...DEFAULT_REVIEW(episodeId), ...r } : DEFAULT_REVIEW(episodeId);
};

/** Children may see and practise this episode. */
export const visibleToStudents = (r: EpisodeReview | undefined | null): boolean => !!r && r.status === 'approved' && r.published === true;

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';

/**
 * The review after an action, or the reasons it is refused. Pure: the caller
 * stores the result and an audit line.
 */
export function applyReviewAction(
  prev: EpisodeReview,
  req: ReviewRequest,
  at: string,
  by: string,
): { review: EpisodeReview } | { errors: string[] } {
  if (!REVIEW_ACTIONS.includes(req.action)) return { errors: ['Unknown review action.'] };
  const base = { ...prev, updatedAt: at, updatedBy: clean(by, 80) || 'superadmin', version: (prev.version || 0) + 1 };
  switch (req.action) {
    case 'approve': {
      const reviewedBy = clean(req.reviewedBy, 80);
      const qualification = clean(req.qualification, 120);
      const errors: string[] = [];
      if (reviewedBy.length < 3) errors.push('Type the name of the qualified instructor who reviewed it.');
      if (qualification.length < 3) errors.push("Type the reviewer's qualification or role.");
      if (req.confirmSafety !== true) errors.push('Confirm that every step, the safety lines and the age suitability were checked.');
      if (errors.length) return { errors };
      // Approval keeps the current publication state: it never publishes by itself.
      return { review: { ...base, status: 'approved', reviewedBy, qualification, reviewedAt: at, note: undefined } };
    }
    case 'request_changes': {
      const note = clean(req.note, 500);
      if (note.length < 3) return { errors: ['Say what needs to change.'] };
      return { review: { ...base, status: 'changes_requested', published: false, note } };
    }
    case 'publish':
      if (prev.status !== 'approved') return { errors: ['Only an approved episode can be published. Record the review first.'] };
      return { review: { ...base, published: true, publishedAt: at } };
    case 'unpublish':
      return { review: { ...base, published: false } };
    case 'reset':
      return { review: { ...base, status: 'awaiting_review', published: false, note: undefined } };
  }
}

export interface ReviewCounts {
  total: number;
  awaiting_review: number;
  approved: number;
  changes_requested: number;
  published: number;
}

export function reviewCounts(episodeIds: string[], reviews: Record<string, EpisodeReview | undefined> | Map<string, EpisodeReview>): ReviewCounts {
  const out: ReviewCounts = { total: episodeIds.length, awaiting_review: 0, approved: 0, changes_requested: 0, published: 0 };
  for (const id of episodeIds) {
    const r = reviewOf(reviews, id);
    out[r.status] += 1;
    if (visibleToStudents(r)) out.published += 1;
  }
  return out;
}
