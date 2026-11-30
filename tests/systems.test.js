import assert from 'node:assert/strict';
import test from 'node:test';
import { circularGesture } from '../src/systems/cursor.js';
import {
  claimChest, completeBoss, completeLesson, completeRevision, dueReviews, earnedAchievements,
  exportSave, freshSave, importSave, lessonStatus, levelFor, loadSave, purchaseCosmetic,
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

test('bean rewards distinguish mastery and retries without farming or losing XP on purchases', () => {
  const save = freshSave();
  const afterReveal = { ...lesson, firstCorrect: 3, attempts: 9, revealed: 1 };
  assert.equal(completeLesson(save, 'w1-01', afterReveal), 80);
  assert.equal(save.lessons['w1-01'].mastered, false);
  assert.equal(completeLesson(save, 'w1-01', lesson), 20);
  assert.equal(save.lessons['w1-01'].mastered, true);
  assert.equal(completeLesson(save, 'w1-01', lesson), 0);
  assert.equal(completeBoss(save, 'boss-1', { score: 4, total: 6 }), 0);
  assert.equal(completeBoss(save, 'boss-1', { score: 5, total: 6 }), 250);
  assert.ok(save.inventory.includes('badge-boss-1'));
  assert.equal(completeBoss(save, 'boss-1', { score: 6, total: 6 }), 0);
  assert.equal(save.bosses['boss-1'].score, 6);
  assert.equal(completeBoss(save, 'boss-final', { score: 6, total: 6 }), 500);
  assert.equal(completeBoss(save, 'final', { score: 6, total: 6 }), 0);
  assert.equal(purchaseCosmetic(save, 'mint'), true);
  assert.equal(purchaseCosmetic(save, 'mint'), false);
  assert.equal(save.beans, 710);
  assert.equal(save.lifetimeBeans, 850);
});

test('treasure and spaced review rewards remain idempotent across a save round trip', () => {
  const save = freshSave();
  assert.ok(claimChest(save, 'chest-jms') >= 5);
  assert.equal(completeRevision(save, 'library', sameDay), 25);
  const restored = importSave(exportSave(save));
  assert.equal(claimChest(restored, 'chest-jms'), 0);
  assert.equal(completeRevision(restored, 'different-quiz', sameDay + 60_000), 0);
  assert.equal(completeRevision(restored, 'library', sameDay + day), 25);
  assert.deepEqual(restored.inventory, ['found-jms']);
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
  assert.deepEqual(earnedAchievements(save, curriculum).map(item => item.id), ['first-sip', 'freshly-brewed', 'full-cup']);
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
  save.explored = ['jms', 'library'];
  save.settings.textSize = 'large';
  save.settings.music = 0.19;
  assert.deepEqual(importSave(exportSave(save)), save);

  const malicious = exportSave(save).replace('"w1-02": {', '"__proto__": {"polluted":true},"w1-02": {');
  assert.equal(Object.hasOwn(importSave(malicious).drafts, '__proto__'), false);
  assert.equal({}.polluted, undefined);
  assert.throws(() => importSave('{"version":1}'), /missing valid progress/);
  assert.throws(() => importSave('{"version":2}'), /unsupported/);
});

test('world location survives export and import with invalid location fields discarded', () => {
  const save = freshSave();
  assert.equal(importSave(exportSave(save)).location, undefined);
  save.location = { x: 0, y: 92.75, room: 'jms', floor: 0 };
  assert.deepEqual(importSave(exportSave(save)).location, save.location);
  save.location = { x: 17, y: 4, room: 'library', floor: 1 };
  assert.deepEqual(importSave(exportSave(save)).location, save.location);
  save.location = { x: 92, y: 10, room: 'Room name', floor: 2 };
  assert.deepEqual(importSave(exportSave(save)).location, { x: 92, y: 10 });
  save.location = { x: Infinity, y: 9 };
  assert.equal(importSave(exportSave(save)).location, undefined);
});

test('storage revives the previous valid backup when primary data is corrupted', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  const save = freshSave();
  completeLesson(save, 'w1-01', lesson);
  assert.equal(storeSave(save, storage), true);
  completeLesson(save, 'w1-02', lesson);
  assert.equal(storeSave(save, storage), true);
  assert.equal(loadSave(storage).beans, 240);
  values.set([...values.keys()].find(key => key.includes('.save.')), '{corrupt');
  assert.equal(loadSave(storage).beans, 120);
  assert.equal(storeSave(save, {}), false);
});

test('levels rise with lifetime XP, including a reachable level 50', () => {
  assert.deepEqual(levelFor(0), { level: 1, rank: 'Decaf Beginner', progress: 0, next: 65, floor: 0 });
  assert.equal(levelFor(64).level, 1);
  assert.equal(levelFor(65).level, 2);
  assert.equal(levelFor(15_000).rank, 'Master of Java');
  assert.equal(levelFor(15_000).progress, 1);
});

function samplePath(shape) {
  return Array.from({ length: 40 }, (_, index) => {
    const time = 15 * index;
    return { ...shape(index, index * 2 * Math.PI / 39), time };
  });
}

test('circle recognition works in both directions and rejects a line, zigzag, square and tiny motion', () => {
  const circle = (direction, radius) => samplePath((index, angle) => ({
    x: 600 + radius * Math.cos(angle),
    y: 400 + radius * Math.sin(direction * angle),
  }));
  assert.equal(circularGesture(circle(1, 56)), true);
  assert.equal(circularGesture(circle(-1, 56)), true);
  assert.equal(circularGesture(circle(1, 6)), false);
  const line = samplePath(index => ({ x: 22 * index, y: 2 * index }));
  assert.equal(circularGesture(line), false);
  const zigzag = samplePath(index => ({ x: index * 4, y: index % 2 === 0 ? 120 : 240 }));
  assert.equal(circularGesture(zigzag), false);
  const square = samplePath(index => {
    const edge = Math.min(Math.floor(index / 10), 3);
    const progress = (index % 10) * 10;
    return [{ x: progress, y: 0 }, { x: 100, y: progress }, { x: 100 - progress, y: 100 }, { x: 0, y: 100 - progress }][edge];
  });
  assert.equal(circularGesture(square), false);
});
