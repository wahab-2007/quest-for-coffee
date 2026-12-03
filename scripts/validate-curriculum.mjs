import assert from 'node:assert/strict';
import { readCurriculum } from './read-curriculum.mjs';
import { gradeExercise, supportedTypes } from '../src/exercises/grading.js';
import { walkthroughs } from '../src/curriculum/walkthroughs/index.js';

const curriculum = await readCurriculum();
const populated = value => typeof value === 'string' && value.trim().length > 0;
const indices = (answer, length) => Array.isArray(answer) && new Set(answer).size === answer.length &&
  answer.every(index => Number.isInteger(index) && index >= 0 && index < length);
const uniqueTypes = new Set();
const prompts = new Set();
const knownLessons = new Set();
let appliedCount = 0;
const typesUsingOptions = ['single','multi','order','bug','match','diagram','trace','scenario','construct','mixed'];

export function validateExercise(exercise, id = exercise.id) {
  assert.ok(supportedTypes.includes(exercise.type), id + ' type');
  for (const key of ['prompt','explanation','hint']) assert.ok(populated(exercise[key]), id + ' ' + key);
  const { type, answer, options = [], pairs = [] } = exercise;
  if (typesUsingOptions.includes(type)) assert.ok(options.length >= 2 && options.every(populated), id + ' options');
  if (['single','bug','diagram','trace','scenario','mixed'].includes(type)) {
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < options.length, id + ' answer index');
  }
  if (['multi','order','construct','match'].includes(type)) {
    assert.ok(indices(answer, type === 'match' ? pairs.length : options.length), id + ' unique valid indices');
  }
  if (type === 'multi') assert.ok(answer.length > 1 && answer.length < options.length, id + ' multi-select count');
  if (type === 'order' || type === 'match') assert.equal(answer.length, options.length, id + ' all items mapped');
  if (type === 'match') assert.ok(pairs.every(populated), id + ' match definitions');
  if (type === 'truefalse') assert.equal(typeof answer, 'boolean', id + ' boolean answer');
  if (type === 'output' || type === 'fix') assert.equal(typeof answer, 'string', id + ' text answer');
  if (type === 'blank') {
    const blanks = exercise.code?.match(/_{4,}/g)?.length ?? 0;
    assert.equal(blanks, Array.isArray(answer) ? answer.length : 1, id + ' number of blanks');
    assert.ok([].concat(answer).every(populated), id + ' filled blanks');
  }
  if (type === 'trace') assert.ok(exercise.steps?.length >= 2, id + ' trace steps');
  if (type === 'diagram') assert.ok(populated(exercise.diagram), id + ' diagram');
  assert.equal(gradeExercise(exercise, answer).correct, true, id + ' canonical grading');
  for (const alternative of exercise.equivalent ?? []) {
    assert.equal(gradeExercise(exercise, alternative).correct, true, id + ' accepted equivalent');
  }
  assert.equal(gradeExercise(exercise, null).correct, false, id + ' rejects omitted answer');
}

for (let week = 0; week <= 9; week++) {
  const lessons = curriculum.inWeek(week);
  const minimum = week ? 12 : 8;
  assert.ok(lessons.length >= minimum, 'Week ' + week + ' needs ' + minimum + ' checkpoints');
  for (const [index, lesson] of lessons.entries()) {
    const id = 'w' + week + '-' + String(index + 1).padStart(2, '0');
    assert.equal(lesson.id, id, 'Consecutive lesson IDs');
    for (const key of ['title','source','objective']) assert.ok(populated(lesson[key]), id + ' ' + key);
    for (const key of ['steps','concepts']) assert.ok(lesson[key]?.length >= 2 && lesson[key].every(populated), id + ' ' + key);
    assert.ok(!knownLessons.has(id), id + ' duplicate');
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(knownLessons.has(prerequisite), id + ' unresolved prerequisite');
    knownLessons.add(id);
    assert.ok(populated(lesson.example.code) && populated(lesson.example.note), id + ' worked Java');
    assert.equal(typeof lesson.example.output, 'string', id + ' example output');
    assert.ok(lesson.exercises.length >= (week ? 7 : 4), id + ' exercise count');
    if (week) {
      assert.ok(populated(lesson.practiceDetail), id + ' practical explanation');
      const applied = lesson.exercises.find(exercise => exercise.id === id + '-applied');
      assert.ok(applied?.type === 'scenario', id + ' applied practice');
      assert.ok(applied.options.every((_, i) => i === applied.answer || populated(applied.feedback[i])), id + ' distractor feedback');
    }
    for (const exercise of lesson.exercises) {
      assert.ok(exercise.id.startsWith(id + '-') && curriculum.exerciseIndex.has(exercise.id), id + ' exercise ID shape');
      validateExercise(exercise);
      uniqueTypes.add(exercise.type);
      if (exercise.id.endsWith('-applied') || exercise.id.endsWith('-trace')) appliedCount++;
      const key = JSON.stringify([exercise.prompt, exercise.code, exercise.options, exercise.diagram, exercise.steps]);
      assert.ok(!prompts.has(key), exercise.id + ' duplicate question');
      prompts.add(key);
    }
  }
}
const challengeIds = new Set();
for (let week = 1; week <= 9; week++) {
  const exercises = curriculum.challengeBank[week];
  assert.equal(exercises.length, 4, 'Four original boss exercises per week');
  for (const exercise of exercises) {
    assert.ok(!challengeIds.has(exercise.id) && exercise.id.startsWith('boss-' + week + '-'), exercise.id);
    assert.equal(curriculum.byId.get(exercise.lessonId)?.week, week, exercise.id + ' related lesson');
    validateExercise(exercise);
    challengeIds.add(exercise.id);
  }
}
assert.equal(curriculum.byId.size, curriculum.ordered.length, 'Unique lesson identifiers');
assert.deepEqual(Object.keys(walkthroughs).sort(), [...knownLessons].filter(id => !id.startsWith('w0-')).sort(), 'A walkthrough for each core lesson');
for (const [id, paragraphs] of Object.entries(walkthroughs)) {
  assert.ok(paragraphs.length >= 2 && paragraphs.every(populated), id + ' walkthrough paragraphs');
}
assert.equal(curriculum.exerciseIndex.size, prompts.size + challengeIds.size, 'Unique exercise identifiers');
assert.ok(curriculum.exerciseIndex.size >= 600, 'At least 600 original exercises');
assert.deepEqual([...uniqueTypes].sort(), [...supportedTypes].sort(), 'All formats covered by course content');
console.log(`Curriculum: ${curriculum.ordered.length} checkpoints including ${curriculum.inWeek(0).length} beginner lessons, ${prompts.size} lesson exercises (${appliedCount} applied and trace questions), ${challengeIds.size} original challenge exercises, ${uniqueTypes.size} formats.`);
