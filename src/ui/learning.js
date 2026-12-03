import { createCodeBlock, mountExercise } from '../exercises/index.js';
import { javaProseRenderer } from '../exercises/inline-code.js';
import { escape } from './shell.js';
import { markGlossaryTerms } from './glossary.js';

export function launchLearning({ lesson, questions, title, kind, delayed = false, seconds = 0, draft, finishLabel = 'Finish', ui }) {
  const total = questions.length;
  const data = draft && draft.step >= 0 ? draft : { step: 0, results: [], tries: 0, hint: 0, answer: null };
  let mounted;
  let clock;
  let disposed = false;
  const deadline = seconds ? Date.now() + seconds * 1000 : 0;

  ui.show(kind, title);
  const panel = ui.content;
  const dialog = panel.closest('dialog');
  const practice = lesson ? mountLessonWorkspace(panel, lesson) : panel;
  if (lesson) dialog?.classList.add('lesson-workspace-panel');
  paintQuestion();
  if (lesson && draft?.step >= 0) focusQuestion();

  function paintQuestion() {
    mounted?.destroy();
    if (!questions[data.step]) { finish(); return; }

    const exercise = questions[data.step];
    const prose = javaProseRenderer(exercise.code, lesson?.example.code);
    ui.sound('question');
    const readout = `Question ${data.step + 1} of ${total}`;
    practice.innerHTML = `
      <div class="study-meter"><progress max="${total}" value="${data.step}" aria-label="Questions completed"></progress><span>${readout}</span></div>
      ${deadline ? '<p id="exam-clock" role="timer"></p>' : ''}
      <div id="exercise-mount"></div>
      <div class="answer-tools">
        ${delayed ? '<button class="button" id="skip-exercise">Skip</button>' : '<button class="button" id="hint-step">Get hint</button>'}
        <button class="button" id="bookmark-exercise" ${delayed ? 'hidden' : ''}>${ui.bookmarked(exercise.id) ? 'Remove bookmark' : 'Bookmark'}</button>
        <button class="button primary" id="next-exercise" disabled>${data.step === total - 1 ? escape(finishLabel) : 'Continue'} <span aria-hidden="true">→</span></button>
      </div>
      <div class="hint-text" id="hint-text" hidden></div>`;

    const next = practice.querySelector('#next-exercise');
    const mark = practice.querySelector('#bookmark-exercise');
    const hint = practice.querySelector('#hint-step');
    const hintText = practice.querySelector('#hint-text');
    const skip = practice.querySelector('#skip-exercise');
    const mount = practice.querySelector('#exercise-mount');
    let accepted = Boolean(data.accepted);

    mounted = mountExercise(mount, exercise, {
      exam: delayed,
      prose,
      showHint: false,
      initialAnswer: data.answer ?? undefined,
      onAnswer: answer => {
        data.answer = answer;
        if (!delayed && accepted) { accepted = false; data.accepted = false; next.disabled = true; }
        if (delayed) next.disabled = !mounted.canSubmit();
        ui.save(data);
      },
      onCheck: result => {
        if (lesson) markGlossaryTerms(mount.querySelector('.q-feedback'));
        if (accepted) return;
        data.tries++;
        ui.onAnswer(exercise, result.correct, data.tries === 1 && data.hint < 3);
        if (result.correct) {
          accepted = true;
          data.accepted = true;
          next.disabled = false;
          ui.sound('correct');
          next.focus();
        } else {
          ui.sound('incorrect');
        }
        ui.save(data);
      },
    });
    if (lesson) markGlossaryTerms(mount.querySelector('.q-prompt'));

    function drawHint() {
      const hints = [
        exercise.hint,
        exercise.hints?.[1] ?? (lesson ? lesson.steps.at(-1) : 'Trace one case at a time. Check the type or value before and after each operation.'),
        exercise.explanation,
      ];
      hintText.hidden = data.hint === 0;
      hintText.innerHTML = data.hint ? prose(hints[data.hint - 1]) : '';
      if (lesson) markGlossaryTerms(hintText);
      if (data.hint === 3) {
        const solution = document.createElement('pre');
        solution.className = 'q-code';
        solution.textContent = formatAnswer(exercise);
        hintText.append(solution);
      }
      if (hint) {
        hint.textContent = ['Get hint', 'More guidance', 'Show solution', 'Solution shown'][data.hint];
        hint.disabled = data.hint === 3;
      }
      if (data.hint === 3) next.disabled = false;
    }
    drawHint();

    if (delayed) next.disabled = !mounted.canSubmit();
    else if (accepted) next.disabled = false;

    if (hint) hint.onclick = () => {
      data.hint = Math.min(3, data.hint + 1);
      ui.sound('page');
      ui.save(data);
      drawHint();
    };
    mark.onclick = () => {
      mark.textContent = ui.bookmark(exercise.id) ? 'Remove bookmark' : 'Bookmark';
    };
    next.onclick = () => {
      const correct = delayed ? mounted.grade().correct : accepted;
      if (delayed) ui.onAnswer(exercise, correct, true);
      advance(exercise, correct);
    };
    if (skip) skip.onclick = () => advance(exercise, false);
    if (deadline) updateTime();
  }

  function advance(exercise, correct) {
    data.results.push({
      id: exercise.id, correct, first: correct && (delayed || data.tries === 1) && data.hint < 3,
      answer: data.answer, revealed: data.hint === 3, tries: data.tries,
    });
    data.step++;
    data.tries = 0;
    data.hint = 0;
    data.accepted = false;
    data.answer = null;
    if (data.step === total) { finish(); return; }
    ui.save(data);
    paintQuestion();
    focusQuestion();
  }

  function focusQuestion() {
    const prompt = practice.querySelector('.q-prompt');
    if (!prompt) return;
    if (lesson) {
      const pane = practice.parentElement;
      pane.scrollTop = 0;
      pane.scrollIntoView({ block: 'start', inline: 'nearest' });
    } else if (dialog) {
      dialog.scrollTop = 0;
    }
    prompt.tabIndex = -1;
    prompt.focus({ preventScroll: true });
  }

  function updateTime() {
    clearTimeout(clock);
    if (disposed) return;
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (!left) { finish(); return; }
    const readout = panel.querySelector('#exam-clock');
    if (!readout) return;
    readout.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} remaining`;
    clock = setTimeout(updateTime, 250);
  }

  function finish() {
    if (disposed) return;
    dispose();
    const known = new Set(data.results.map(result => result.id));
    const results = [...data.results, ...questions.filter(question => !known.has(question.id))
      .map(question => ({ id: question.id, correct: false, first: false, revealed: false, tries: 0 }))];
    ui.finish({
      total, results, score: results.filter(item => item.correct).length,
      firstCorrect: results.filter(item => item.first).length,
      revealed: results.filter(item => item.revealed).length,
      attempts: results.reduce((count, item) => count + item.tries, 0),
    });
  }

  function dispose() {
    disposed = true;
    clearTimeout(clock);
    mounted?.destroy();
    if (lesson) dialog?.classList.remove('lesson-workspace-panel');
  }

  return { dispose };
}

function mountLessonWorkspace(panel, lesson) {
  const prose = javaProseRenderer(lesson.example.code);
  panel.innerHTML = `
    <nav class="lesson-jumps" aria-label="Lesson sections">
      <button type="button" class="button compact" data-pane="lesson-explanation">Explanation</button>
      <button type="button" class="button compact" data-pane="lesson-practice">Practice</button>
    </nav>
    <div class="lesson-workspace">
      <section class="lesson-pane lesson-explanation" id="lesson-explanation" aria-labelledby="explanation-title" tabindex="0">
        <h3 class="lesson-pane-heading" id="explanation-title" tabindex="-1">Explanation</h3>
        <aside class="learning-objective"><strong>Learning objective</strong><p>${prose(lesson.objective)}</p></aside>
        ${walkthroughMarkup(lesson, prose)}
        <details class="worked-example" open><summary>Worked Java example</summary><div id="worked-code"></div>
        <p>${prose(lesson.example.note)}</p>
        ${lesson.example.mode === 'compile' ? '<small class="muted">Verified for compilation. This example needs a desktop display to demonstrate its window.</small>' :
          `<p><strong>Output</strong></p><pre class="q-code">${escape(lesson.example.output || '(no output)')}</pre>`}
        </details>
        ${lesson.practiceDetail ? `<aside class="practice-note"><strong>In practice</strong><p>${prose(lesson.practiceDetail)}</p></aside>` : ''}
        ${conceptNotesMarkup(lesson, prose)}
        <p class="lesson-source muted">Source reference · ${escape(lesson.source)}</p>
      </section>
      <section class="lesson-pane lesson-practice" id="lesson-practice" aria-labelledby="practice-title" tabindex="0">
        <h3 class="lesson-pane-heading" id="practice-title" tabindex="-1">Practice</h3>
        <div class="lesson-practice-content"></div>
      </section>
    </div>`;
  mountWorkedCode(panel.querySelector('#worked-code'), lesson.example.code);
  markGlossaryTerms(panel.querySelector('.lesson-explanation'));
  for (const control of panel.querySelectorAll('.lesson-jumps button')) {
    control.onclick = () => {
      const pane = panel.querySelector('#' + control.dataset.pane);
      pane.scrollIntoView({ block: 'start', inline: 'nearest' });
      pane.querySelector('h3').focus({ preventScroll: true });
    };
  }
  return panel.querySelector('.lesson-practice-content');
}

export function walkthroughMarkup(lesson, prose) {
  return `<div class="lesson-teach">${lesson.walkthrough.map(paragraph => `<p>${prose(paragraph)}</p>`).join('')}</div>`;
}

export function conceptNotesMarkup(lesson, prose) {
  if (lesson.walkthrough === lesson.steps) return '';
  return `<details class="worked-example concept-notes"><summary>Concept notes</summary>
    ${lesson.steps.map(step => `<p>${prose(step)}</p>`).join('')}
  </details>`;
}

function mountWorkedCode(container, source) {
  const block = createCodeBlock(source);
  const tools = document.createElement('div');
  tools.className = 'q-editor-tools';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const copy = document.createElement('button');
  copy.className = 'button compact';
  copy.type = 'button';
  copy.textContent = 'Copy code';
  tools.append(status, copy);
  container.append(block, tools);

  copy.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(source);
      status.textContent = 'Java code copied.';
    } catch {
      if (!block.isConnected) return;
      const selection = window.getSelection();
      if (!selection) {
        status.textContent = 'Select the code and copy it manually.';
        return;
      }
      const code = block.querySelector('code');
      code.parentElement.focus({ preventScroll: true });
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Code selected. Copy it using your device’s copy command.';
    }
  });
}

export function resultsMarkup(summary, nextLabel, reviewRows = '') {
  return `
    <div class="stats-grid results">
      <div class="tile"><small>Score</small><strong class="big">${summary.score} / ${summary.total}</strong></div>
      <div class="tile"><small>First-attempt accuracy</small><strong class="big">${Math.round(100 * summary.firstCorrect / summary.total)}%</strong></div>
    </div>
    ${reviewRows}
    <div class="panel-actions">
      ${nextLabel ? `<button class="button primary" data-action="next">${escape(nextLabel)} <span aria-hidden="true">→</span></button>` : ''}
      <button class="button" data-action="close">Course route</button>
    </div>`;
}

export function formatAnswer(exercise, answer = exercise.answer) {
  const { options, pairs, type } = exercise;
  if (answer === null) return 'No answer submitted';
  if (type === 'match' && Array.isArray(answer)) {
    return answer.map((index, position) => options[position] + ' → ' + (pairs[index] ?? '(unmatched)')).join('\n');
  }
  if (Array.isArray(answer) && options) return answer.map(index => options[index]).join(type === 'construct' ? ' ' : '\n');
  if (Array.isArray(answer)) return answer.map((value, index) => 'Blank ' + (index + 1) + ' · ' + value).join('\n');
  if (typeof answer === 'number' && options) return options[answer];
  if (typeof answer === 'boolean') return answer ? 'True' : 'False';
  return answer || '(no output)';
}
