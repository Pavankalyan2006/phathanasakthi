import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_REVIEW, applyReviewAction, reviewCounts, reviewOf, visibleToStudents } from './review';

const AT = '2026-12-05T10:00:00Z';
const ok = (r: ReturnType<typeof applyReviewAction>) => {
  assert.ok('review' in r, JSON.stringify(r));
  return (r as any).review;
};

test('a new episode is awaiting review and hidden from children', () => {
  const r = reviewOf({}, 'yoga-c3-e07');
  assert.equal(r.status, 'awaiting_review');
  assert.equal(r.published, false);
  assert.equal(visibleToStudents(r), false);
});

test('approval needs a reviewer, a qualification and the safety confirmation, and never publishes by itself', () => {
  const prev = DEFAULT_REVIEW('karate-c5-e20');
  const refused = applyReviewAction(prev, { action: 'approve', reviewedBy: 'x' }, AT, 'admin');
  assert.ok('errors' in refused && refused.errors.length === 3);
  const approved = ok(applyReviewAction(prev, { action: 'approve', reviewedBy: 'Sensei Rao', qualification: 'Karate instructor, 3rd dan', confirmSafety: true }, AT, 'admin'));
  assert.equal(approved.status, 'approved');
  assert.equal(approved.published, false);
  assert.equal(visibleToStudents(approved), false);
  assert.equal(approved.version, 1);
  const live = ok(applyReviewAction(approved, { action: 'publish' }, AT, 'admin'));
  assert.equal(visibleToStudents(live), true);
});

test('publishing an unreviewed episode is refused; changes requested hides it again', () => {
  assert.ok('errors' in applyReviewAction(DEFAULT_REVIEW('a'), { action: 'publish' }, AT, 'admin'));
  const live = { ...DEFAULT_REVIEW('a'), status: 'approved' as const, published: true, version: 2 };
  assert.ok('errors' in applyReviewAction(live, { action: 'request_changes', note: '' }, AT, 'admin'));
  const back = ok(applyReviewAction(live, { action: 'request_changes', note: 'Step 3 needs a wall to hold.' }, AT, 'admin'));
  assert.equal(back.published, false);
  assert.equal(visibleToStudents(back), false);
  const hidden = ok(applyReviewAction(live, { action: 'unpublish' }, AT, 'admin'));
  assert.equal(hidden.status, 'approved');
  assert.equal(visibleToStudents(hidden), false);
  assert.ok('errors' in applyReviewAction(live, { action: 'delete' as any }, AT, 'admin'));
});

test('text is cleaned (no markup, length-limited)', () => {
  const r = ok(applyReviewAction(DEFAULT_REVIEW('a'), { action: 'approve', reviewedBy: '<b>Asha</b>   K', qualification: 'PE teacher', confirmSafety: true }, AT, 'x'));
  assert.equal(r.reviewedBy, 'b Asha /b K');
});

test('counts', () => {
  const reviews = { a: { ...DEFAULT_REVIEW('a'), status: 'approved' as const, published: true }, b: { ...DEFAULT_REVIEW('b'), status: 'approved' as const } };
  assert.deepEqual(reviewCounts(['a', 'b', 'c'], reviews), { total: 3, awaiting_review: 1, approved: 2, changes_requested: 0, published: 1 });
});
