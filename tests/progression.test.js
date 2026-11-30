import test from 'node:test';
import assert from 'node:assert/strict';
import { readCurriculum } from '../scripts/read-curriculum.mjs';
import { completeBoss, completeLesson, earnedAchievements, exportSave, freshSave, importSave, lessonStatus } from '../src/systems/save.js';
import { gradeExercise } from '../src/exercises/grading.js';

test('every checkpoint and all nine boss gates lead to a reachable final', async () => {
  const { ordered, inWeek } = await readCurriculum();
  let save = freshSave();
  for (let week = 1; week <= 9; week++) {
    const bossId = 'boss-' + week;
    assert.equal(lessonStatus(save, bossId, ordered), 'locked');
    for (const lesson of inWeek(week)) {
      assert.equal(lessonStatus(save, lesson.id, ordered), 'available', lesson.id);
      const total = lesson.exercises.length;
      const score = lesson.exercises.filter(item => gradeExercise(item, item.answer).correct).length;
      assert.equal(score, total, lesson.id);
      assert.ok(completeLesson(save, lesson.id, { score, total, firstCorrect: score, attempts: total }) > 0);
      assert.equal(lessonStatus(save, lesson.id, ordered), 'perfect');
      assert.equal(completeLesson(save, lesson.id, { score, total, firstCorrect: score }), 0);
    }
    assert.equal(lessonStatus(save, bossId, ordered), 'available');
    assert.equal(completeBoss(save, bossId, { score: 6, total: 10 }), 0);
    assert.equal(completeBoss(save, bossId, { score: 8, total: 10 }), 250);
    assert.equal(completeBoss(save, bossId, { score: 10, total: 10 }), 0);
    save = importSave(exportSave(save));
  }
  assert.equal(lessonStatus(save, 'final', ordered), 'available');
  assert.equal(completeBoss(save, 'final', { score: 23, total: 27 }), 500);
  assert.equal(lessonStatus(save, 'final', ordered), 'completed');
  assert.ok(earnedAchievements(save, ordered).some(item => item.id === 'java-master'));
  assert.equal(Object.keys(save.lessons).length, ordered.length);
});
