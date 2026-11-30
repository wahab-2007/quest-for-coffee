import { createCodeBlock, mountExercise } from '../exercises/index.js';
import { bean, escape } from './shell.js';
import { drawBoss } from './boss-art.js';

export function launchLearning({ lesson, questions, title, kind, bossId, delayed = false, seconds = 0, draft, ui }) {
  const total = questions.length;
  const data = draft ?? { step: lesson ? -1 : 0, results: [], tries: 0, hint: 0, answer: null };
  let mounted;
  let clock;
  let disposed = false;
  const deadline = seconds ? Date.now() + seconds * 1000 : 0;

  ui.show(kind, title);
  const panel = ui.content;
  paint();

  function paint() {
    mounted?.destroy();
    if (data.step < 0) {
      panel.innerHTML = `
        <div class="tutor-note"><span class="tutor-icon" aria-hidden="true"></span><p><strong>Professor Mocha</strong><br>${escape(lesson.objective)}</p></div>
        <div class="lesson-teach">${lesson.steps.map(step => `<p>${escape(step)}</p>`).join('')}</div>
        <details class="worked-example" open><summary>Worked Java example</summary><div id="worked-code"></div>
        <p>${escape(lesson.example.note)}</p>
        ${lesson.example.mode === 'compile' ? '<small class="muted">Verified for compilation. This example needs a desktop display to demonstrate its window.</small>' :
          `<p><strong>Output</strong></p><pre class="q-code">${escape(lesson.example.output || '(no output)')}</pre>`}
        </details>
        <p class="muted">Source reference · ${escape(lesson.source)}</p>
        <div class="panel-actions"><button class="button primary" id="practice">Begin practice <span aria-hidden="true">→</span></button></div>`;
      panel.querySelector('#worked-code').append(createCodeBlock(lesson.example.code));
      panel.querySelector('#practice').onclick = () => { data.step = 0; ui.save(data); paint(); };
      return;
    }
    if (!questions[data.step]) { finish(); return; }

    const exercise = questions[data.step];
    ui.sound('question');
    const resolve = delayed ? total : total - data.results.filter(item => item.correct).length;
    const readout = `Question ${data.step + 1} / ${total}`;
    panel.innerHTML = `
      ${bossId ? `<div class="boss-encounter">
        <canvas id="boss-pixel" width="18" height="17" aria-hidden="true"></canvas>
        <div><div class="boss-heading"><strong>${escape(title)}</strong><span>${readout}</span></div>
        <progress id="boss-resolve" max="${total}" value="${delayed ? data.step : resolve}" aria-label="${delayed ? 'Questions completed' : 'Boss resolve'}"></progress>
        <small id="boss-resolve-label">${delayed ? 'Feedback after submission' : resolve + ' / ' + total + ' resolve left'}</small></div>
      </div>` : `<div class="study-meter"><progress max="${total}" value="${data.step}" aria-label="Questions completed"></progress><span>${readout}</span></div>`}

      ${deadline ? '<p id="exam-clock" role="timer"></p>' : ''}
      <div id="exercise-mount"></div>
      <div class="answer-tools">
        ${delayed ? '<button class="button" id="skip-exercise">Skip</button>' : '<button class="button" id="hint-step">Get hint</button>'}
        <button class="button" id="bookmark-exercise" ${delayed ? 'hidden' : ''}>${ui.bookmarked(exercise.id) ? 'Remove bookmark' : 'Bookmark'}</button>
        <button class="button primary" id="next-exercise" disabled>${data.step === total - 1 ? 'Finish' : 'Continue'} <span aria-hidden="true">→</span></button>
      </div>
      <div class="hint-text" id="hint-text" hidden></div>`;

    if (bossId) drawBoss(panel.querySelector('#boss-pixel'), bossId);
    const next = panel.querySelector('#next-exercise');
    const mark = panel.querySelector('#bookmark-exercise');
    const hint = panel.querySelector('#hint-step');
    const hintText = panel.querySelector('#hint-text');
    const skip = panel.querySelector('#skip-exercise');
    const mount = panel.querySelector('#exercise-mount');
    let accepted = Boolean(data.accepted);

    mounted = mountExercise(mount, exercise, {
      exam: delayed,
      showHint: false,
      initialAnswer: data.answer ?? undefined,
      onAnswer: answer => {
        data.answer = answer;
        if (!delayed && accepted) { accepted = false; data.accepted = false; next.disabled = true; }
        if (delayed) next.disabled = !mounted.canSubmit();
        ui.save(data);
      },
      onCheck: result => {
        if (accepted) return;
        data.tries++;
        ui.onAnswer(exercise, result.correct, data.tries === 1 && data.hint < 3);
        if (result.correct) {
          accepted = true;
          data.accepted = true;
          next.disabled = false;
          if (bossId) {
            panel.querySelector('#boss-resolve').value = resolve - 1;
            panel.querySelector('#boss-resolve-label').textContent = `${resolve - 1} / ${total} resolve left`;
            panel.querySelector('#boss-pixel').classList.add('boss-hit');
          }
          ui.sound(bossId ? 'bossHit' : 'correct');
          next.focus();
        } else {
          ui.sound('incorrect');
        }
        ui.save(data);
      },
    });

    function drawHint() {
      const hints = [
        exercise.hint,
        exercise.hints?.[1] ?? (lesson ? lesson.steps.at(-1) : 'Trace one case at a time. Check the type or value before and after each operation.'),
        exercise.explanation,
      ];
      hintText.hidden = data.hint === 0;
      hintText.textContent = data.hint ? hints[data.hint - 1] : '';
      if (data.hint === 3) {
        const solution = document.createElement('pre');
        solution.className = 'q-code';
        solution.textContent = solutionText(exercise);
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
    ui.save(data);
    paint();
    panel.closest('dialog').scrollTop = 0;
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
  }

  return { dispose };
}

export function rewardMarkup(summary, earned, nextLabel, reviewRows = '') {
  return `
    <div class="stats-grid reward">
      <div class="tile"><small>Score</small><strong class="big">${summary.score} / ${summary.total}</strong></div>
      <div class="tile"><small>First-attempt accuracy</small><strong class="big">${Math.round(100 * summary.firstCorrect / summary.total)}%</strong></div>
      <div class="tile"><small>Beans earned</small><strong class="big">${bean} +${earned}</strong></div>
    </div>
    ${reviewRows}
    <div class="panel-actions">
      ${nextLabel ? `<button class="button primary" data-action="next">${escape(nextLabel)} <span aria-hidden="true">→</span></button>` : ''}
      <button class="button" data-action="close">Return to campus</button>
    </div>`;
}

function solutionText(exercise) {
  const { answer, options, pairs, type } = exercise;
  if (type === 'match') return answer.map((index, position) => options[position] + ' → ' + pairs[index]).join('\n');
  if (Array.isArray(answer) && options) return answer.map(index => options[index]).join(type === 'construct' ? ' ' : '\n');
  if (Array.isArray(answer)) return answer.map((value, index) => 'Blank ' + (index + 1) + ' · ' + value).join('\n');
  if (typeof answer === 'number' && options) return options[answer];
  if (typeof answer === 'boolean') return answer ? 'True' : 'False';
  return answer || '(no output)';
}
