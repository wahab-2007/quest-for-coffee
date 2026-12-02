import { appendJava, createCodeBlock, createCodeEditor } from './code.js';
import { diagnoseAnswer, gradeExercise } from './grading.js';
import { javaProseRenderer } from './inline-code.js';

export { createCodeBlock, gradeExercise };
export { supportedTypes } from './grading.js';

const labels = {
  single: 'Choose one answer',
  multi: 'Select all that apply',
  blank: 'Complete the Java code',
  order: 'Put the lines in order',
  output: 'Predict the output',
  bug: 'Identify the bug',
  fix: 'Fix the code',
  match: 'Match the concepts',
  diagram: 'Read the object diagram',
  trace: 'Step through the code',
  truefalse: 'True or false',
  scenario: 'Apply the concept',
  construct: 'Build the code',
  mixed: 'Review challenge',
};

let exerciseNumber = 0;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function proseElement(tag, className, text, prose) {
  const node = element(tag, className);
  node.innerHTML = prose(text);
  return node;
}

function button(text, onClick, className = 'q-minor') {
  const control = element('button', className, text);
  control.type = 'button';
  control.addEventListener('click', onClick);
  return control;
}

function choiceGroup(items, answer, update, multiple, name, prose, values = items.map((_, index) => index)) {
  const group = element('div', 'q-choices');
  for (const [index, text] of items.entries()) {
    const value = values[index];
    const input = element('input');
    input.type = multiple ? 'checkbox' : 'radio';
    input.name = name;
    input.checked = multiple ? (answer ?? []).includes(value) : answer === value;
    input.addEventListener('change', () => {
      if (!multiple) {
        update(value);
      } else {
        update([...group.querySelectorAll('input')].flatMap((control, position) =>
          control.checked ? [values[position]] : []));
      }
    });
    const label = element('label', 'q-choice');
    label.append(input, proseElement('span', '', text, prose));
    group.append(label);
  }
  return group;
}

function fillBlanks(exercise, values, update) {
  const source = exercise.code ?? '';
  const parts = source.split(/_{4,}/u);
  const count = Array.isArray(exercise.answer) ? exercise.answer.length : 1;
  const current = Array.from({ length: count }, (_, index) => values[index] ?? '');
  const box = element('div', 'q-blank');
  if (parts.length === count + 1) {
    const code = element('pre', 'q-code-inline');
    for (let index = 0; index < parts.length; index++) {
      appendJava(code, parts[index]);
      if (index < count) code.append(blankInput(index));
    }
    box.append(code);
  } else {
    if (source) box.append(createCodeBlock(source));
    for (let index = 0; index < count; index++) {
      const label = element('label', 'q-field', `Blank ${index + 1}`);
      label.append(blankInput(index));
      box.append(label);
    }
  }
  return box;

  function blankInput(index) {
    const input = element('input', 'q-blank-input');
    input.type = 'text';
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.setAttribute('aria-label', `Blank ${index + 1}`);
    input.value = current[index];
    input.placeholder = '…';
    input.addEventListener('input', () => {
      current[index] = input.value;
      update([...current]);
    });
    return input;
  }
}

function reorder(exercise, answer, update) {
  const list = element('ol', 'q-reorder');
  let order = [...answer];
  let grabbed;
  const move = (from, to, control) => {
    if (from === to || from < 0 || to < 0 || from >= order.length || to >= order.length) return;
    const [item] = order.splice(from, 1);
    order.splice(to, 0, item);
    update([...order]);
    draw();
    if (control) {
      const row = list.children[to];
      const focusTarget = row.querySelector(`[data-move="${control}"]:not([disabled])`) ?? row.querySelector('button:not([disabled])');
      focusTarget?.focus();
    }
  };

  function draw() {
    list.replaceChildren();
    order.forEach((item, index) => {
      const row = element('li', 'q-order-line');
      row.draggable = true;
      row.addEventListener('dragstart', event => {
        grabbed = index;
        event.dataTransfer.effectAllowed = 'move';
        // Firefox requires assigning drag data even when we keep the index locally.
        event.dataTransfer.setData('text/plain', String(index));
        row.classList.add('q-grabbed');
      });
      row.addEventListener('dragend', () => {
        grabbed = undefined;
        row.classList.remove('q-grabbed');
      });
      row.addEventListener('dragover', event => {
        if (grabbed === undefined) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      });
      row.addEventListener('drop', event => {
        if (grabbed === undefined) return;
        event.preventDefault();
        move(grabbed, index);
        grabbed = undefined;
      });
      const line = element('code');
      appendJava(line, exercise.options[item]);
      const controls = element('span', 'q-order-controls');
      for (const [direction, arrow, offset] of [['up', '↑', -1], ['down', '↓', 1]]) {
        const control = button(arrow, () => move(index, index + offset, direction));
        control.dataset.move = direction;
        control.setAttribute('aria-label', `Move line ${index + 1} ${direction}`);
        control.disabled = index + offset < 0 || index + offset >= order.length;
        controls.append(control);
      }
      row.append(line, controls);
      list.append(row);
    });
  }

  draw();
  return list;
}

function construction(exercise, initialAnswer, update) {
  const panel = element('div', 'q-construction');
  const result = element('div', 'q-assembled');
  const tokens = element('div', 'q-token-bank');
  result.setAttribute('aria-label', 'Constructed code');
  tokens.setAttribute('aria-label', 'Available tokens');
  panel.append(result, tokens);
  let selection = initialAnswer;

  function draw(focusedIndex) {
    result.replaceChildren();
    tokens.replaceChildren();
    if (!selection.length) result.append(element('span', 'q-help', 'Choose tokens in the order they should appear.'));
    for (const token of selection) {
      const control = button(exercise.options[token], () => {
        selection = selection.filter(value => value !== token);
        update(selection);
        draw(token);
      }, 'q-chip');
      control.dataset.token = token;
      control.setAttribute('aria-label', `Remove ${exercise.options[token]}`);
      result.append(control);
    }
    exercise.options.forEach((value, index) => {
      if (selection.includes(index)) return;
      const control = button(value, () => {
        selection = [...selection, index];
        update(selection);
        draw(index);
      }, 'q-chip');
      control.dataset.token = index;
      control.setAttribute('aria-label', `Add ${value}`);
      tokens.append(control);
    });
    if (focusedIndex !== undefined) panel.querySelector(`[data-token="${focusedIndex}"]`)?.focus();
  }

  draw();
  return panel;
}

function matchPairs(exercise, answer, update, prose) {
  const list = element('div', 'q-pairs');
  const current = Array.from({ length: exercise.options.length }, (_, index) => answer[index]);
  exercise.options.forEach((word, index) => {
    const label = proseElement('label', '', word, prose);
    const select = element('select');
    const placeholder = element('option', '', 'Select a match');
    placeholder.value = '';
    select.append(placeholder);
    exercise.pairs.forEach((definition, position) => {
      const option = element('option', '', definition);
      option.value = String(position);
      select.append(option);
    });
    select.value = current[index] === undefined ? '' : String(current[index]);
    select.addEventListener('change', () => {
      current[index] = select.value === '' ? undefined : Number(select.value);
      update([...current]);
    });
    label.append(select);
    list.append(label);
  });
  return list;
}

function traceSteps(steps, prose) {
  const section = element('section', 'q-trace');
  const readout = element('div', 'q-trace-readout');
  readout.setAttribute('aria-live', 'polite');
  const actions = element('div', 'q-trace-actions');
  let cursor = 0;
  const previous = button('← Previous step', () => advance(-1, previous));
  const next = button('Next step →', () => advance(1, next));
  actions.append(previous, next);
  section.append(readout, actions);

  function advance(offset, currentControl) {
    cursor += offset;
    draw();
    if (currentControl.disabled) (offset < 0 ? next : previous).focus();
  }

  function draw() {
    const step = steps[cursor];
    readout.replaceChildren(element('span', 'q-kind', `Curated trace · Step ${cursor + 1} / ${steps.length}`),
      proseElement('strong', '', step.label, prose));
    if (step.state && typeof step.state === 'object' && !Array.isArray(step.state)) {
      const variables = element('dl', 'q-variables');
      for (const [name, value] of Object.entries(step.state)) {
        variables.append(element('dt', '', name), element('dd', '', String(value)));
      }
      readout.append(variables);
    } else if (step.state !== undefined) {
      readout.append(element('pre', '', Array.isArray(step.state) ? step.state.join('\n') : String(step.state)));
    }
    if (step.output !== undefined) {
      readout.append(element('small', '', 'Output so far'), element('pre', '', step.output || '(none)'));
    }
    previous.disabled = cursor === 0;
    next.disabled = cursor === steps.length - 1;
  }

  draw();
  return section;
}

function startingAnswer(exercise, initialAnswer) {
  const { type, options, answer } = exercise;
  if (type === 'order') {
    if (Array.isArray(initialAnswer) && initialAnswer.length === options.length &&
        new Set(initialAnswer).size === options.length &&
        initialAnswer.every(value => Number.isInteger(value) && value >= 0 && value < options.length)) return [...initialAnswer];
    const order = options.map((_, index) => index);
    for (let attempt = 0; attempt < options.length && gradeExercise(exercise, order).correct; attempt++) {
      order.push(order.shift());
    }
    return order;
  }
  if (type === 'multi' || type === 'construct' || type === 'match') {
    if (!Array.isArray(initialAnswer)) return [];
    const size = type === 'match' ? exercise.pairs.length : options.length;
    const isIndex = value => Number.isInteger(value) && value >= 0 && value < size;
    if (type === 'match') return initialAnswer.slice(0, options.length).map(value => isIndex(value) ? value : undefined);
    return [...new Set(initialAnswer.filter(isIndex))];
  }
  if (type === 'blank') {
    const blanks = Array.isArray(answer) ? answer.length : 1;
    const values = Array.isArray(initialAnswer) ? initialAnswer : [initialAnswer];
    return Array.from({ length: blanks }, (_, index) => typeof values[index] === 'string' ? values[index] : '');
  }
  if (type === 'fix') return typeof initialAnswer === 'string' ? initialAnswer : exercise.code ?? '';
  if (type === 'output') return typeof initialAnswer === 'string' ? initialAnswer : '';
  return initialAnswer;
}

function isReady(exercise, answer) {
  if (exercise.type === 'match') return answer.filter(Number.isInteger).length === exercise.options.length;
  if (exercise.type === 'blank') return answer.every(value => value.trim().length > 0);
  if (Array.isArray(answer)) return answer.length > 0;
  if (exercise.type === 'fix') return answer.trim().length > 0;
  return answer !== undefined && answer !== null;
}

export function mountExercise(container, exercise, {
  onCheck = () => {},
  onAnswer = () => {},
  exam = false,
  showHint = true,
  initialAnswer,
  prose = javaProseRenderer(exercise.code),
} = {}) {
  const name = `quest-exercise-${++exerciseNumber}`;
  const root = element('section', 'q-exercise');
  root.dataset.exerciseId = exercise.id;
  let answer = startingAnswer(exercise, initialAnswer);
  let answered = initialAnswer !== undefined && initialAnswer !== null;
  const canSubmit = () => isReady(exercise, answer) && (
    answered || (!exam && ['order', 'fix'].includes(exercise.type))
  );
  const title = proseElement('h3', 'q-prompt', exercise.prompt, prose);
  title.id = `${name}-title`;
  root.setAttribute('aria-labelledby', title.id);
  root.append(element('div', 'q-kind', labels[exercise.type] ?? 'Exercise'), title);

  function update(value) {
    answer = value;
    answered = true;
    feedback.replaceChildren();
    feedback.hidden = true;
    root.removeAttribute('data-result');
    root.querySelector('[aria-invalid=true]')?.removeAttribute('aria-invalid');
    if (check) check.disabled = !canSubmit();
    onAnswer(answer);
  }

  if (exercise.code && !['blank', 'fix'].includes(exercise.type)) root.append(createCodeBlock(exercise.code));
  if (exercise.diagram) root.append(element('pre', 'q-diagram', exercise.diagram));
  if (exercise.type === 'trace' && exercise.steps?.length) root.append(traceSteps(exercise.steps, prose));

  const input = element('div', 'q-input');
  if (exercise.type === 'blank') {
    input.append(fillBlanks(exercise, answer, update));
  } else if (exercise.type === 'order') {
    input.append(reorder(exercise, answer, update));
  } else if (exercise.type === 'construct') {
    input.append(construction(exercise, answer, update));
  } else if (exercise.type === 'match') {
    input.append(matchPairs(exercise, answer, update, prose));
  } else if (exercise.type === 'fix') {
    input.append(createCodeEditor({ value: answer, onInput: update }));
  } else if (exercise.type === 'output') {
    const label = element('label', 'q-field', 'Exact program output');
    const text = element('textarea', 'q-output');
    const noOutput = button('No output', () => {
      text.value = '';
      markOutput(true);
      update('');
    });
    function markOutput(empty) {
      noOutput.setAttribute('aria-pressed', String(empty));
    }
    text.wrap = 'off';
    text.rows = 4;
    text.spellcheck = false;
    text.value = answer;
    markOutput(answer === '' && answered);
    text.addEventListener('input', () => {
      markOutput(text.value === '');
      update(text.value);
    });
    label.append(text);
    input.append(label, noOutput);
  } else if (exercise.type === 'truefalse') {
    input.append(choiceGroup(['True', 'False'], answer, update, false, name, prose, [true, false]));
  } else {
    input.append(choiceGroup(exercise.options ?? [], answer, update, exercise.type === 'multi', name, prose));
  }
  root.append(input);

  const feedback = element('div', 'q-feedback');
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  feedback.hidden = true;
  let check;
  const grade = () => gradeExercise(exercise, canSubmit() ? answer : undefined);

  if (!exam) {
    const actions = element('div', 'q-exercise-actions');
    check = button('Check answer', () => {
      const result = grade();
      root.dataset.result = result.correct ? 'correct' : 'incorrect';
      if (!result.correct) root.querySelector('.q-editor textarea')?.setAttribute('aria-invalid', 'true');
      feedback.replaceChildren(element('strong', '', result.correct ? 'Correct' : 'Try another answer'));
      const reasons = element('ul', 'q-option-feedback');
      const selected = Array.isArray(answer) ? answer : [answer];
      const expected = Array.isArray(exercise.answer) ? exercise.answer : [exercise.answer];
      exercise.feedback?.forEach((reason, index) => {
        if (reason && (result.correct || (selected.includes(index) && !expected.includes(index)))) {
          reasons.append(proseElement('li', '', `${exercise.options?.[index] ?? ''} · ${reason}`, prose));
        }
      });
      if (result.correct || !reasons.childElementCount) {
        const detail = result.correct ? result.explanation : diagnoseAnswer(exercise, answer) ||
          (showHint && exercise.hint) || 'Check the rule in the question, or use a hint to work through it.';
        if (detail) feedback.append(proseElement('p', '', detail, prose));
      }
      if (reasons.childElementCount) feedback.append(reasons);
      feedback.hidden = false;
      onCheck(result);
    }, 'q-check');
    check.disabled = !canSubmit();
    actions.append(check);
    if (showHint && exercise.hint) {
      const hint = element('details', 'q-hint');
      hint.append(element('summary', '', 'Show hint'), proseElement('p', '', exercise.hint, prose));
      actions.append(hint);
    }
    root.append(actions, feedback);
  }

  container.append(root);
  return {
    destroy: () => root.remove(),
    getAnswer: () => answer,
    canSubmit,
    grade,
    focus: () => input.querySelector('input,textarea,select,button')?.focus(),
  };
}
