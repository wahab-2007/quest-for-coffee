import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeExercise, supportedTypes } from '../src/exercises/index.js';
import { diagnoseAnswer } from '../src/exercises/grading.js';

function correct(type, expected, provided, equivalent) {
  return gradeExercise({ type, answer: expected, equivalent, explanation: 'Feedback' }, provided).correct;
}

test('single, bug, diagram, trace, scenario, and mixed exercises use exact option indices', () => {
  for (const type of ['single', 'bug', 'diagram', 'trace', 'scenario', 'mixed']) {
    assert.deepEqual(gradeExercise({ type, answer: 0, explanation: 'Selected the first item' }, 0),
      { correct: true, explanation: 'Selected the first item' });
    assert.equal(correct(type, 0, '0'), false);
    assert.equal(correct(type, 0, 1), false);
    assert.equal(correct(type, 0, undefined), false);
  }
});

test('multi-select accepts any order and rejects partial, duplicate and extra options', () => {
  assert.equal(correct('multi', [0, 2], [2, 0]), true);
  assert.equal(correct('multi', [0, 2], [0]), false);
  assert.equal(correct('multi', [0, 2], [0, 0]), false);
  assert.equal(correct('multi', [0, 2], [0, 2, 3]), false);
});

test('code answers ignore spacing while preserving Java tokens and blank context', () => {
  assert.equal(correct('blank', ['private', 'total += 1'], [' private ', 'total+=1']), true);
  assert.equal(correct('blank', ['private', 'int'], ['private']), false);
  assert.equal(correct('blank', 'new Box<>()', 'newBox<>()'), false);
  assert.equal(correct('blank', 'String', 'string'), false);
  assert.equal(correct('blank', 'public', 'public //'), false);
  assert.equal(correct('fix', 'return x + +y;', 'return x++y;'), false);
  assert.equal(correct('fix', 'return 1.0;', 'return 1 . 0;'), false);
  assert.equal(correct('fix', 'return total + 1;', 'return total /* advance */ + 1;'), true);
  assert.equal(correct('fix', 'return "a b";', 'return "a  b";'), false);
  assert.equal(correct('fix', 'return "//a";', 'return "//b";'), false);
  assert.equal(correct('fix', "return ' ';", "return '\\t';"), false);
  assert.equal(correct('fix', 'non-sealed class Box {}', 'non - sealed class Box {}'), false);
  assert.equal(correct('fix', 'return 10;', 'return 0xA;', ['return 0xA;']), true);
  assert.equal(correct('blank', ['int', '0'], ['int', '0x0'], [['int', '0x0']]), true);
});

test('Unicode escapes and Java text blocks preserve meaning during grading', () => {
  assert.equal(correct('fix', String.raw`return "\u0061";`, 'return "a";'), false);
  assert.equal(correct('fix', 'return """\n a\n  """;', 'return """\n a\n """;'), false);
});

test('order and construction accept only canonical or authored alternative sequences', () => {
  for (const type of ['order', 'construct']) {
    assert.equal(correct(type, [1, 2, 0], [1, 2, 0]), true);
    assert.equal(correct(type, [1, 2, 0], [1, 0, 2]), false);
    assert.equal(correct(type, [1, 2, 0], [2, 1, 0], [[2, 1, 0]]), true);
    assert.equal(correct(type, [1, 2, 0], [1, 2]), false);
  }
});

test('matching compares each pair in sequence and true or false is a boolean', () => {
  assert.equal(correct('match', [2, 0, 1], [2, 0, 1]), true);
  assert.equal(correct('match', [2, 0, 1], [2, 1, 0]), false);
  assert.equal(correct('match', [2, 0, 1], [2, undefined, 1]), false);
  assert.equal(correct('match', [2, 0, 1], [2, , 1]), false);
  assert.equal(correct('truefalse', false, false), true);
  assert.equal(correct('truefalse', false, 'false'), false);
});

test('output grading preserves capitalization, blank lines, and significant spaces', () => {
  assert.equal(correct('output', 'Hi\nBye\n', 'Hi\r\nBye'), true);
  assert.equal(correct('output', 'Hi\nBye', 'hi\nBye'), false);
  assert.equal(correct('output', ' Hi \nBye', 'Hi\nBye'), false);
  assert.equal(correct('output', 'Hi\n\n', 'Hi'), false);
  assert.equal(correct('output', '', ''), true);
});

test('unknown exercise types cannot grade a matching answer correct', () => {
  assert.equal(supportedTypes.length, 14);
  assert.equal(correct('unsupported', 1, 1), false);
});

test('output and multi-select feedback locate the issue without giving away answers', () => {
  const output = { type: 'output', answer: 'first\nsecond' };
  assert.match(diagnoseAnswer(output, ''), /prints something/);
  assert.match(diagnoseAnswer(output, 'first'), /how many lines/);
  assert.match(diagnoseAnswer(output, 'first\nwrong'), /^Line 2/);
  assert.equal(diagnoseAnswer(output, 'first\r\nsecond'), '');
  const select = { type: 'multi', answer: [0, 2], equivalent: [[1, 2]] };
  assert.match(diagnoseAnswer(select, [1]), /fit so far/);
  assert.match(diagnoseAnswer(select, [3]), /does not fit/);
});
