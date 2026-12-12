import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CANVAS_H, CANVAS_W, canRedo, canUndo, floodFill, mixColours, newCanvasDoc, pushOp, redo, simplify, symmetricCopies, undo, validateCanvasDoc, visibleOps } from './canvasDoc';
import { COLOURING_CATEGORIES, COLOURING_PAGES, newColouring, paint, redoFill, resetFills, undoFill, validateColouring } from './colouring';
import { layoutRepeat, MOTIFS, motifPath, newRepeat, validatePattern } from './patterns';
import { POSTER_TEMPLATES, validatePoster, shapePath } from './poster';
import { achievements, builtInChallenges, cleanChallenge, isLate, meaningful, validateDoc } from './projects';
import { CREATIVE_STRINGS } from './strings';
import { cleanTitle, isThumb } from './types';
import { countChars, countWords, newPoem, newStory, readingMinutes, STORY_PROMPTS, POEM_PROMPTS, STORY_CATEGORIES, POEM_CATEGORIES, validatePoem, validateStory } from './writing';

const stroke = (pts: number[]) => ({ t: 's' as const, tool: 'pencil' as const, c: '#000000', w: 4, a: 1, pts });

test('drawing: undo/redo pointer, new step drops the redo tail', () => {
  let d = newCanvasDoc();
  d = pushOp(d, stroke([1, 1, 5, 5]));
  d = pushOp(d, stroke([10, 10, 20, 20]));
  assert.equal(visibleOps(d).length, 2);
  d = undo(d);
  assert.equal(visibleOps(d).length, 1); assert.ok(canRedo(d));
  d = redo(d); assert.equal(d.n, 2);
  d = undo(d); d = pushOp(d, { t: 'fill', c: '#ff0000', x: 3, y: 3 });
  assert.equal(d.ops.length, 2); assert.ok(!canRedo(d));
  assert.ok(!canUndo(undo(undo(d))));
});

test('drawing: validation rejects bad input and accepts good documents', () => {
  let d = newCanvasDoc('#ffffff', { mode: 'rotate', n: 8 });
  d = pushOp(d, stroke([1, 2, 3, 4]));
  d = pushOp(d, { t: 'circle', c: '#1e88e5', w: 3, a: 0.8, fill: true, x1: 10, y1: 10, x2: 50, y2: 50 });
  d = pushOp(d, { t: 'text', c: '#000000', s: 32, x: 100, y: 100, text: 'నా బొమ్మ' });
  assert.equal(validateCanvasDoc(d), null);
  assert.ok(validateCanvasDoc({ ...d, bg: 'red' }));
  assert.ok(validateCanvasDoc({ ...d, n: 99 }));
  assert.ok(validateCanvasDoc({ ...d, ops: [{ t: 's', tool: 'laser', c: '#000000', w: 1, a: 1, pts: [1, 1] }], n: 1 }));
  assert.ok(validateCanvasDoc({ ...d, ops: [{ t: 'script', c: '#000000' }], n: 1 }));
  assert.ok(validateCanvasDoc({ ...d, ops: [{ t: 'text', c: '#000000', s: 20, x: 0, y: 0, text: 'x'.repeat(201) }], n: 1 }));
});

test('simplify keeps ends and drops near points; symmetry copies', () => {
  assert.deepEqual(simplify([0, 0, 0.2, 0.2, 0.4, 0.4, 10, 10]), [0, 0, 10, 10]);
  const cx = CANVAS_W / 2, cy = CANVAS_H / 2;
  assert.deepEqual(symmetricCopies([cx + 10, cy], { mode: 'mirror', n: 2 }), [[cx + 10, cy], [cx - 10, cy]]);
  const rot = symmetricCopies([cx + 100, cy], { mode: 'rotate', n: 4 });
  assert.equal(rot.length, 4);
  assert.deepEqual(rot[1], [cx, cy + 100]);
  assert.deepEqual(symmetricCopies([1, 2], undefined), [[1, 2]]);
});

test('flood fill fills a closed area only', () => {
  const W = 10, H = 10, data = new Uint8ClampedArray(W * H * 4).fill(255);
  for (let y = 0; y < H; y++) data.set([0, 0, 0, 255], (y * W + 5) * 4); // black wall at x=5
  const n = floodFill(data, W, H, 1, 1, [255, 0, 0, 255]);
  assert.equal(n, 50);
  assert.deepEqual([...data.slice((2 * W + 2) * 4, (2 * W + 2) * 4 + 4)], [255, 0, 0, 255]);
  assert.deepEqual([...data.slice((2 * W + 8) * 4, (2 * W + 8) * 4 + 4)], [255, 255, 255, 255]);
  assert.equal(floodFill(data, W, H, 1, 1, [255, 0, 0, 255]), 0, 'same colour: nothing to do');
  assert.equal(floodFill(data, W, H, 50, 1, [0, 0, 255, 255]), 0, 'outside');
});

test('colour mixing is an RGB average', () => {
  assert.equal(mixColours('#ff0000', '#0000ff'), '#800080');
  assert.equal(mixColours('#000000', '#ffffff', 0), '#000000');
});

test('writing counts work in English, Telugu and Hindi', () => {
  assert.equal(countWords('The crow was thirsty.'), 4);
  assert.equal(countWords('కాకి దాహంతో ఉంది'), 3);
  assert.equal(countWords('कौआ प्यासा था।'), 3);
  assert.equal(countWords('   '), 0);
  assert.equal(countChars('a b'), 2);
  assert.equal(readingMinutes(0), 0); assert.equal(readingMinutes(10), 1); assert.equal(readingMinutes(270), 3);
  assert.equal(validateStory(newStory()), null);
  assert.equal(validatePoem(newPoem()), null);
  assert.ok(validateStory({ v: 1, paragraphs: ['x'.repeat(20_001)] }));
  assert.ok(validatePoem({ v: 1, lines: [5] }));
  for (const band of ['c1_2', 'c3_4', 'c5_6', 'c7_8', 'c9_10'] as const) { assert.ok(STORY_PROMPTS[band].length); assert.ok(POEM_PROMPTS[band].length); }
  assert.equal(STORY_CATEGORIES.length, 8); assert.equal(POEM_CATEGORIES.length, 8);
});

test('poster templates are valid; validation rejects unknown stickers', () => {
  assert.equal(POSTER_TEMPLATES.length, 10);
  for (const t of POSTER_TEMPLATES) assert.equal(validatePoster(t.make()), null, t.id);
  const d = POSTER_TEMPLATES[1].make();
  assert.ok(validatePoster({ ...d, layers: [{ id: 'a', type: 'sticker', x: 0, y: 0, w: 10, h: 10, rot: 0, emoji: '<script>' }] }));
  for (const s of ['rect', 'circle', 'triangle', 'star', 'heart'] as const) assert.match(shapePath(s, 10, 10), /^M.*Z$/);
});

test('colouring: every category has an original page, fills validate, undo/redo/reset', () => {
  for (const c of COLOURING_CATEGORIES) assert.ok(COLOURING_PAGES.some((p) => p.category === c.id), c.id);
  for (const p of COLOURING_PAGES) assert.equal(new Set(p.regions.map((r) => r.id)).size, p.regions.length, p.id);
  let d = newColouring('cat');
  d = paint(d, 'head', '#ff9800'); d = paint(d, 'body', '#795548');
  assert.equal(validateColouring(d), null);
  d = undoFill(d); assert.deepEqual(d.fills, { head: '#ff9800' });
  d = redoFill(d); assert.equal(d.fills.body, '#795548');
  d = resetFills(d); assert.deepEqual(d.fills, {}); assert.equal(undoFill(d).fills.body, '#795548');
  assert.ok(validateColouring({ ...d, fills: { nope: '#000000' } }));
  assert.ok(validateColouring({ ...d, page: 'missing' }));
});

test('patterns: layout, motifs, validation', () => {
  const p = newRepeat();
  const placed = layoutRepeat(p, 600, 600);
  assert.equal(placed.length, 36);
  assert.notEqual(placed[0].colour, placed[1].colour);
  for (const m of MOTIFS) assert.match(motifPath(m), /^M/);
  assert.equal(validatePattern(p), null);
  assert.ok(validatePattern({ ...p, cols: 40 }));
  assert.equal(validatePattern({ v: 1, mode: 'draw', canvas: newCanvasDoc('#ffffff', { mode: 'rotate', n: 8 }) }), null);
});

test('projects: effort before stars, challenges, achievements, titles, thumbnails', () => {
  let d = newCanvasDoc();
  assert.equal(meaningful('drawing', d), false);
  for (let i = 0; i < 5; i++) d = pushOp(d, stroke([i, i, i + 9, i + 9]));
  assert.equal(meaningful('drawing', d), true);
  assert.equal(meaningful('story', { v: 1, paragraphs: ['one two three'] }), false);
  assert.equal(meaningful('story', { v: 1, paragraphs: [Array(31).fill('word').join(' ')] }), true);
  assert.equal(meaningful('colouring', paint(paint(paint(newColouring('cat'), 'head', '#000000'), 'body', '#000000'), 'nose', '#000000')), true);
  assert.ok(validateDoc('poem', { v: 2 }));
  const ch = builtInChallenges('2026-12-11');
  assert.deepEqual(ch.map((c) => c.period), ['daily', 'weekly', 'monthly']);
  assert.equal(ch[0].deadline, '2026-12-11'); assert.equal(ch[1].id, 'weekly-2026-12-07'); assert.equal(ch[1].deadline, '2026-12-13'); assert.equal(ch[2].deadline, '2026-12-31');
  assert.notEqual(builtInChallenges('2026-12-12')[0].title.English, ch[0].title.English);
  assert.deepEqual(cleanChallenge({ title: 'x' }), { error: 'Give the challenge a title.' });
  const ok = cleanChallenge({ title: 'Tree poster', kind: 'poster', deadline: '2026-12-20' });
  assert.ok(!('error' in ok) && ok.section === 'all' && ok.status === 'open');
  assert.equal(isLate('2026-12-20', '2026-12-21'), true); assert.equal(isLate('2026-12-20', '2026-12-20'), false);
  const a = achievements([{ kind: 'story', status: 'finished' } as any], 0);
  assert.ok(a.find((x) => x.id === 'first')!.earned); assert.ok(!a.find((x) => x.id === 'challenger')!.earned);
  assert.equal(cleanTitle('  My\u0000  picture  '), 'My picture');
  assert.ok(isThumb('data:image/jpeg;base64,AAAA')); assert.ok(!isThumb('data:text/html;base64,AAAA')); assert.ok(!isThumb('javascript:alert(1)'));
});

test('creative strings in all three languages', () => {
  const telugu = /[ఀ-౿]/, devanagari = /[ऀ-ॿ]/;
  for (const [k, t] of Object.entries(CREATIVE_STRINGS)) {
    assert.ok(t.English && t.Telugu && t.Hindi, k);
    assert.ok(telugu.test(t.Telugu), `Telugu ${k}`); assert.ok(devanagari.test(t.Hindi), `Hindi ${k}`);
  }
});
