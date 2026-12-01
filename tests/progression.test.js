import test from 'node:test';
import assert from 'node:assert/strict';
import { readCurriculum } from '../scripts/read-curriculum.mjs';
import { completeBoss, completeLesson, exportSave, freshSave, importSave, lessonStatus } from '../src/systems/save.js';
import { gradeExercise } from '../src/exercises/grading.js';

test('every checkpoint and all nine weekly assessments lead to a reachable final', async () => {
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
      completeLesson(save, lesson.id, { score, total, firstCorrect: score, attempts: total });
      assert.equal(lessonStatus(save, lesson.id, ordered), 'perfect');
      }
    assert.equal(lessonStatus(save, bossId, ordered), 'available');
    assert.equal(completeBoss(save, bossId, { score: 6, total: 10 }), false);
    assert.equal(completeBoss(save, bossId, { score: 8, total: 10 }), true);
    assert.equal(completeBoss(save, bossId, { score: 10, total: 10 }), true);
    save = importSave(exportSave(save));
  }
  assert.equal(lessonStatus(save, 'final', ordered), 'available');
  assert.equal(completeBoss(save, 'final', { score: 23, total: 27 }), true);
  assert.equal(lessonStatus(save, 'final', ordered), 'completed');
  assert.equal(save.bosses.final.score, 23);
  assert.equal(Object.keys(save.lessons).length, ordered.length);
});
