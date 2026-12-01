import assert from 'node:assert/strict';
import test from 'node:test';
import {
  completeBoss, completeLesson, dueReviews, exportSave, freshSave, importSave, lessonStatus, loadSave,
  recordMistake, reviewExercise, storeSave, weekUnlocked,
} from '../src/systems/save.js';

const lesson = { total: 6, score: 6, firstCorrect: 6, attempts: 6, revealed: 0 };
const curriculum = [
  { id: 'w1-01', week: 1, exercises: [{ id: 'w1-01-e1' }] },
  { id: 'w1-02', week: 1 },
  { id: 'w2-01', week: 2 },
];
const sameDay = Date.UTC(2026, 8, 9, 21, 0);
const day = 86_400_000;

test('lesson retries retain mastery and assessments retain the best passing result', () => {
  const save = freshSave();
  completeLesson(save, 'w1-01', { ...lesson, firstCorrect: 3, attempts: 9, revealed: 1 });
  assert.equal(save.lessons['w1-01'].mastered, false);
  completeLesson(save, 'w1-01', lesson);
  completeLesson(save, 'w1-01', { ...lesson, score: 4 });
  assert.equal(save.lessons['w1-01'].mastered, true);
  assert.equal(save.lessons['w1-01'].score, 6);
  assert.equal(save.lessons['w1-01'].attempts, 21);
  assert.equal(completeBoss(save, 'boss-1', { score: 4, total: 6 }), false);
  assert.equal(completeBoss(save, 'boss-1', { score: 6, total: 6 }), true);
  assert.equal(completeBoss(save, 'boss-1', { score: 5, total: 6 }), true);
  assert.equal(save.bosses['boss-1'].score, 6);
  assert.equal(completeBoss(save, 'boss-final', { score: 6, total: 6 }), true);
  assert.equal(save.bosses.final.score, 6);
});

test('only the next checkpoint is available, with boss gates between weeks', () => {
  const save = freshSave();
  assert.equal(lessonStatus(save, 'w1-01', curriculum), 'available');
  assert.equal(lessonStatus(save, 'w1-02', curriculum), 'locked');
  assert.equal(lessonStatus(save, 'boss-1', curriculum), 'locked');
  assert.equal(weekUnlocked(save, 2), false);
  completeLesson(save, 'w1-01', lesson);
  assert.equal(lessonStatus(save, 'w1-01', curriculum), 'perfect');
  recordMistake(save, 'w1-01-e1', ['scope'], Date.now() - day);
  assert.equal(lessonStatus(save, 'w1-01', curriculum), 'revision');
  assert.equal(lessonStatus(save, 'w1-02', curriculum), 'available');
  assert.equal(lessonStatus(save, 'boss-1', curriculum), 'locked');
  completeLesson(save, 'w1-02', { ...lesson, score: 5, firstCorrect: 4 });
  assert.equal(lessonStatus(save, 'w1-02', curriculum), 'completed');
  assert.equal(lessonStatus(save, 'boss-1', curriculum), 'available');
  completeBoss(save, 'boss-1', { score: 5, total: 6 });
  assert.equal(weekUnlocked(save, 2), true);
  assert.equal(lessonStatus(save, 'w2-01', curriculum), 'available');
});

test('revision moves between same-day practice and one, three, seven and fourteen days', () => {
  const save = freshSave();
  recordMistake(save, 'w4-02-e3', ['recursion', 'scope'], sameDay);
  assert.deepEqual(dueReviews(save, sameDay), []);
  assert.equal(dueReviews(save, sameDay + 600_000)[0].id, 'w4-02-e3');
  for (const [index, interval] of [1, 3, 7, 14, 14].entries()) {
    const now = sameDay + 20 * day * (index + 1);
    reviewExercise(save, 'w4-02-e3', true, now);
    assert.equal(save.review['w4-02-e3'].due, now + interval * day);
  }
  reviewExercise(save, 'w4-02-e3', false, sameDay + 110 * day);
  assert.equal(save.review['w4-02-e3'].streak, 0);
  assert.equal(save.review['w4-02-e3'].misses, 2);
  assert.deepEqual(save.review['w4-02-e3'].concepts, ['recursion', 'scope']);
});

test('mistakes preserve readable concept labels through review and save export', () => {
  const save = freshSave();
  recordMistake(save, 'w8-04-e2', ['Happens-before', 'Event dispatch thread', '  Intrinsic\t locks ', 42], sameDay);
  recordMistake(save, 'w8-04-e2', ['Event dispatch thread', 'Monitor ownership'], sameDay);
  const restored = importSave(exportSave(save));
  const expected = ['Happens-before', 'Event dispatch thread', 'Intrinsic locks', 'Monitor ownership'];
  assert.deepEqual(dueReviews(restored, sameDay + day)[0].concepts, expected);
  reviewExercise(restored, 'w8-04-e2', true, sameDay);
  assert.deepEqual(restored.review['w8-04-e2'].concepts, expected);
});

test('save round trip retains drafts and settings and sanitises hostile object fields', () => {
  const save = freshSave();
  completeLesson(save, 'w1-01', lesson);
  save.drafts['w1-02'] = { index: 1, answers: { 'w1-02-e1': 'public int size()' } };
  save.bookmarks = ['w1-02-e1'];
  save.exams.push({ score: 8, total: 10, selected: ['w1-02-e1'] });
  save.settings.textSize = 'large';
  save.settings.music = 0.19;
  assert.deepEqual(importSave(exportSave(save)), save);

  const malicious = exportSave(save).replace('"w1-02": {', '"__proto__": {"polluted":true},"w1-02": {');
  assert.equal(Object.hasOwn(importSave(malicious).drafts, '__proto__'), false);
  assert.equal({}.polluted, undefined);
  assert.throws(() => importSave('{"version":1}'), /missing valid progress/);
  assert.throws(() => importSave('{"version":2}'), /unsupported/);
});

test('storage revives the previous valid backup when primary data is corrupted', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  const save = freshSave();
  completeLesson(save, 'w1-01', lesson);
  assert.equal(storeSave(save, storage), true);
  completeLesson(save, 'w1-02', lesson);
  assert.equal(storeSave(save, storage), true);
  assert.equal(Object.keys(loadSave(storage).lessons).length, 2);
  values.set([...values.keys()].find(key => key.includes('.save.')), '{corrupt');
  assert.deepEqual(Object.keys(loadSave(storage).lessons), ['w1-01']);
  assert.equal(storeSave(save, {}), false);
});

test('legacy saves retain lessons, assessment passes, drafts and preferences without game rewards', () => {
  const old = freshSave();
  completeLesson(old, 'w1-01', lesson);
  completeBoss(old, 'boss-1', { score: 5, total: 6 });
  old.drafts['w2-01'] = { step: 0, answer: null, results: [] };
  old.settings.music = 0.1;
  old.settings.pointer = 'cone';
  delete old.settings.theme;
  Object.assign(old, { beans: 210, lifetimeBeans: 450, inventory: ['badge-boss-1'], mapWeek: 2, explored: ['jms'] });

  const saved = importSave(exportSave(old));
  assert.deepEqual(saved.lessons, old.lessons);
  assert.deepEqual(saved.bosses, old.bosses);
  assert.deepEqual(saved.drafts, old.drafts);
  assert.equal(saved.settings.music, 0.1);
  assert.equal(saved.settings.theme, 'astro');
  assert.equal(weekUnlocked(saved, 2), true);
  assert.equal('pointer' in saved.settings, false);
  for (const field of ['beans', 'lifetimeBeans', 'inventory', 'mapWeek', 'explored']) {
    assert.equal(field in saved, false);
  }
  old.settings.theme = 'unsupported-palette';
  assert.deepEqual(importSave(exportSave(old)), saved);
});
