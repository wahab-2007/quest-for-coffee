import '@fontsource-variable/atkinson-hyperlegible-next';
import './exercises/exercises.css';
import './ui/style.css';
import './map/trail.css';
import './space/drift.css';
import { curriculum } from './curriculum/index.js';
import { referenceComparisons } from './curriculum/reference.js';
import { weeks } from './curriculum/weeks.js';
import { mapMarkup, updateMap } from './map/board.js';
import { cumulative, sample } from './curriculum/model.js';
import { createAudio } from './systems/audio.js';
import { javaProseRenderer } from './exercises/inline-code.js';
import { mountSpace } from './space/drift.js';
import { themes } from './ui/themes.js';
import {
  freshSave, loadSave, storeSave, exportSave, importSave, completeLesson, completeBoss,
  recordMistake, reviewExercise, dueReviews, lessonStatus,
} from './systems/save.js';
import { downloadJson, escape, shell } from './ui/shell.js';
import { conceptNotesMarkup, formatAnswer, launchLearning, resultsMarkup, walkthroughMarkup } from './ui/learning.js';
import { bindGlossary, glossaryMarkup, markGlossaryTerms, mountGlossaryTooltip } from './ui/glossary.js';

const root = document.querySelector('#app');
root.innerHTML = shell(mapMarkup());
const find = selector => root.querySelector(selector);
const game = find('#game');
const panel = find('#panel');
const content = find('#panel-content');
const { ordered: allLessons, byId, exerciseIndex } = curriculum;
const beginnerLessons = curriculum.inWeek(0);
const lessons = allLessons.filter(lesson => lesson.week !== 0);
const status = id => lessonStatus(save, id, allLessons);
const finished = id => Boolean(save.lessons[id] || save.bosses[id]);
const countFinished = () => allLessons.filter(item => finished(item.id)).length;
const settingKeys = ['master', 'music', 'sfx', 'ambience'];
const movementPreference = matchMedia('(prefers-reduced-motion: reduce)');
const challengeName = week => `Week ${week} assessment`;
let save = loadSave();
let activeSession;
let nextAction;
let panelOpener;
let courseNeedsUpdate = false;
let toastTimer;
let storageWarning = false;
let lastStudyTick = Date.now();
let activeInputAt = Date.now();

const audio = createAudio(save.settings);
const space = mountSpace(game, themes[0].particles);
const hideDefinition = mountGlossaryTooltip(panel);

applySettings();
updateCourse();

function persist() {
  if (!storeSave(save) && !storageWarning) {
    storageWarning = true;
    say('Browser storage is unavailable. Export your save to keep this session.');
  }
}

function say(message) {
  const toast = find('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2700);
}

function applySettings() {
  audio.configure(save.settings);
  game.dataset.contrast = save.settings.contrast;
  const reduced = save.settings.reducedMotion || movementPreference.matches;
  game.dataset.motion = reduced;
  space.setReducedMotion(reduced);
  document.documentElement.dataset.text = save.settings.textSize;
  applyTheme(themes.find(theme => theme.id === save.settings.theme) ?? themes[0]);
}

function applyTheme(theme) {
  const html = document.documentElement;
  if (html.dataset.theme === theme.id) return;
  html.dataset.theme = theme.id;
  const colors = {
    page: theme.page, night: theme.surface, card: theme.page,
    ink: theme.ink, muted: theme.muted, link: theme.accent, focus: theme.accent,
    primary: theme.action,
  };
  for (const [name, value] of Object.entries(colors)) {
    if (theme.id === 'astro') html.style.removeProperty('--' + name);
    else html.style.setProperty('--' + name, value);
  }
  document.querySelector('meta[name="theme-color"]').content = theme.page;
  space.setPalette(theme.particles);
}

function route(path) {
  history.replaceState(null, '', '#' + path);
}

function restoreRoute() {
  const [section, id] = location.hash.slice(1).split('/');
  if (section === 'continuous') {
    startContinuous(id);
  } else if (section === 'lesson' && byId.has(id)) {
    startLesson(id);
  } else if (section === 'boss' && /^(?:boss-[1-9]|final)$/.test(id)) {
    startBoss(id);
  } else if (pageViews.has(section)) {
    open(section);
  } else {
    route('course');
    audio.setScene('course');
  }
}

function nextObjective() {
  for (const { week } of weeks) {
    const lesson = curriculum.inWeek(week).find(item => !finished(item.id));
    if (lesson) return lesson;
    const id = 'boss-' + week;
    if (!finished(id)) return { id, title: challengeName(week), week };
  }
  if (!finished('final')) return { id: 'final', title: 'Final assessment', week: 9 };
  return null;
}

function updateCourse() {
  courseNeedsUpdate = false;
  const active = nextObjective();
  const next = find('#next-checkpoint');
  const resume = active && byId.has(active.id) ? inProgressDraft(active) : undefined;
  next.hidden = !active;
  next.title = active?.title ?? '';
  find('#next-checkpoint-label').textContent = resume ? 'Resume lesson' : 'Next checkpoint';
  const position = find('#resume-position');
  position.hidden = !resume;
  position.textContent = resume ? `Question ${resume.step + 1} of ${active.exercises.length}` : '';
  if (resume) next.setAttribute('aria-describedby', position.id);
  else next.removeAttribute('aria-describedby');
  const done = countFinished();
  find('#course-progress').textContent = `${done} / ${allLessons.length} lessons complete`;
  const meter = find('#course-meter');
  meter.max = allLessons.length;
  meter.value = done;
  const continuous = nextContinuousLesson();
  const continuousStarted = continuous && (continuous !== allLessons[0] || inProgressDraft(continuous));
  find('#continuous-course').textContent = !continuous ? 'Review continuous course' :
    continuousStarted ? 'Resume continuous course' : 'Start continuous course';
  const beginner = nextBeginner();
  const beginnerButton = find('#beginner-checkpoint');
  beginnerButton.textContent = beginner?.id === beginnerLessons[0].id ? 'Start from zero' :
    beginner ? 'Continue basics' : 'Review basics';
  const sections = [{ week: 0, topic: 'Java from zero' }, ...weeks].map(({ week, topic }) => {
    const checkpoints = curriculum.inWeek(week).map((lesson, index) => ({
      ...checkpoint(lesson.id, lesson.title, String(index + 1).padStart(2, '0')),
      resume: Boolean(inProgressDraft(lesson)),
    }));
    if (week) checkpoints.push(checkpoint('boss-' + week, challengeName(week), '↓'));
    if (week === weeks.length) checkpoints.push(checkpoint('final', 'Final assessment', '↓'));
    return { week, topic, checkpoints };
  });
  updateMap(find('#course-route'), sections, active?.id);
}

function nextBeginner() {
  return beginnerLessons.find(lesson => !finished(lesson.id));
}

function nextContinuousLesson() {
  return allLessons.find(lesson => !finished(lesson.id));
}

function showPanel(label, title, learning = false) {
  hideDefinition();
  panel.classList.toggle('learning', learning);
  if (!panel.open) {
    panelOpener = document.activeElement;
    persist();
    panel.showModal();
    space.setPaused(true);
    audio.play('menuOpen');
  }
  find('#panel-label').textContent = label;
  find('#panel-title').textContent = title;
  find('#panel-title').focus({ preventScroll: true });
  panel.scrollTop = 0;
}

function cleanPanel() {
  activeSession?.dispose();
  activeSession = undefined;
  nextAction = undefined;
}

function closePanel({ keepRoute = false, focus = true } = {}) {
  if (!panel.open) return;
  const opener = panelOpener;
  panelOpener = undefined;
  hideDefinition();
  cleanPanel();
  panel.close();
  space.setPaused(false);
  if (courseNeedsUpdate) updateCourse();
  audio.setScene('course');
  audio.play('menuClose');
  if (!keepRoute) route('course');
  if (focus) {
    if (opener?.isConnected && opener.matches('button:not(:disabled), a') && !opener.hidden) opener.focus();
    else focusCourse();
  }
}

function focusCourse() {
  const target = find('#course-route [aria-current="step"]');
  if (target) target.closest('details').open = true;
  (target ?? find('#map-title')).focus();
}

const pageViews = new Set(['revision', 'library', 'glossary', 'settings', 'exam']);

function open(view) {
  const pages = {
    revision: ['Study tools', 'Revision', revisionMarkup],
    library: ['Study tools', 'Java reference', libraryMarkup],
    glossary: ['Study tools', 'Java glossary', glossaryMarkup],
    settings: ['Preferences', 'Settings', settingsMarkup],
    exam: ['Examination', 'Practice examinations', examMarkup],
  };
  const page = pages[view];
  if (!page) return;
  cleanPanel();
  showPanel(page[0], page[1]);
  content.innerHTML = page[2]();
  route(view);
  if (view === 'library' || view === 'revision') audio.setScene('revision');
  if (view === 'settings') bindSettings();
  if (view === 'library') bindLibrary();
  if (view === 'glossary') bindGlossary(content);
  if (view === 'exam') content.querySelector('form').onsubmit = setupExam;
}

function startContinuous(id) {
  const lesson = nextContinuousLesson() ?? byId.get(id) ?? allLessons[0];
  startLesson(lesson.id, true);
}

function startLesson(id, continuous = false) {
  const lesson = byId.get(id);
  if (!lesson) return;
  cleanPanel();
  route((continuous ? 'continuous/' : 'lesson/') + id);
  audio.setScene('lesson');
  const beginner = lesson.week === 0;
  if (beginner) find('[data-week="0"]').open = true;
  const draft = save.drafts[id];
  const position = allLessons.indexOf(lesson) + 1;
  const reviewing = continuous && finished(id);
  const next = continuous && allLessons.slice(position).find(item => reviewing || !finished(item.id));
  const kind = continuous ? `Continuous course · Lesson ${position} of ${allLessons.length}` :
    `${beginner ? 'Java from zero' : 'Week ' + lesson.week} · Lesson ${Number(id.split('-')[1])}`;
  activeSession = launchLearning({
    lesson, questions: lesson.exercises, kind,
    title: lesson.title, draft: isDraft(draft, lesson) ? draft : undefined,
    finishLabel: continuous ? (next ? 'Next lesson' : reviewing ? 'Finish review' : 'Finish course') : undefined,
    ui: sessionTools({
      draft: data => {
        save.drafts[id] = data;
        courseNeedsUpdate = true;
        persist();
      },
      finish: summary => {
        delete save.drafts[id];
        completeLesson(save, id, summary);
        persist();
        if (!continuous) {
          complete(summary, 'Lesson complete', lesson.concepts.join(' · '), (beginner && nextBeginner()) || nextObjective());
          return;
        }
        updateCourse();
        if (next) startLesson(next.id, true);
        else {
          cleanPanel();
          route('course');
          showPanel('Continuous course', reviewing ? 'Review complete' : 'Course complete');
          content.innerHTML = `<p class="intro">${countFinished()} of ${allLessons.length} lessons complete.</p>
            <button class="button primary" data-action="close">Back to course</button>`;
        }
      },
    }),
  });
}

function inProgressDraft(lesson) {
  const draft = save.drafts[lesson.id];
  return draft?.step >= 0 && isDraft(draft, lesson) ? draft : undefined;
}

function isDraft(draft, lesson) {
  const exercise = lesson.exercises[draft?.step];
  const answer = draft?.answer;
  const validAnswer = answer === null || answer === undefined || (exercise && (
    ['blank','fix','output'].includes(exercise.type)
      ? typeof answer === 'string' || (exercise.type === 'blank' && Array.isArray(answer) && answer.every(item => typeof item === 'string'))
      : Array.isArray(answer) ? answer.every(item => item === null || Number.isInteger(item))
        : typeof answer === 'boolean' || Number.isInteger(answer)
  ));
  return Boolean(validAnswer && draft && Number.isInteger(draft.step) && draft.step >= -1 && draft.step < lesson.exercises.length &&
    Array.isArray(draft.results) && draft.results.length === Math.max(0, draft.step) &&
    draft.results.every((item, index) => item?.id === lesson.exercises[index].id) &&
    Number.isInteger(draft.hint) && draft.hint >= 0 && draft.hint <= 3 && Number.isSafeInteger(draft.tries));
}

function startBoss(id) {
  const final = id === 'final';
  const week = Number(id.slice(-1));
  const name = final ? 'Final assessment' : challengeName(week);
  cleanPanel();
  showPanel(final ? 'IOOP2' : `Week ${week}`, name);
  content.innerHTML = `<p class="intro">Score at least 70% to pass. In guided practice you can retry questions or ask for hints.</p>
      <div class="grid-actions"><button class="button primary" id="boss-guided">Guided practice</button><button class="button" id="boss-exam">Exam conditions</button></div>`;
  content.querySelector('#boss-guided').onclick = () => launch(false);
  content.querySelector('#boss-exam').onclick = () => launch(true);
  route('boss/' + id);

  function launch(exam) {
    cleanPanel();
    audio.setScene(final ? 'final' : 'boss');
    const pool = final
      ? weeks.flatMap(({ week }) => [...cumulative(curriculum.inWeek(week), 1), ...sample(curriculum.challengeBank[week], 2)])
      : [...cumulative(curriculum.inWeek(week), 6), ...curriculum.challengeBank[week]];
    activeSession = launchLearning({
      questions: pool, kind: final ? 'Cumulative assessment' : `Week ${week} assessment`, title: name, delayed: exam,
      ui: sessionTools({ finish: summary => {
        const passed = completeBoss(save, id, summary);
        persist();
        complete(summary, passed ? 'Assessment passed' : 'Assessment results',
          passed ? 'Your result has been added to your progress.' : 'Try the corrections below, then return for another attempt.',
          passed ? nextObjective() : { id, button: 'Retry assessment' });
      } }),
    });
  }
}

function bookChanged(id) {
  const index = save.bookmarks.indexOf(id);
  if (index >= 0) save.bookmarks.splice(index, 1);
  else save.bookmarks.push(id);
  persist();
  return index < 0;
}

function sessionTools({ draft = () => {}, finish, mode = 'study' }) {
  return {
    show: (label, title) => showPanel(label, title, true), content, save: draft, finish,
    sound: name => audio.play(name),
    bookmarked: id => save.bookmarks.includes(id), bookmark: bookChanged,
    onAnswer(exercise, correct, first) {
      save.stats.answers++;
      if (first) save.stats.firstAnswers++;
      if (correct) {
        save.stats.correct++;
        if (first) save.stats.firstCorrect++;
      }
      if (mode === 'revision' || correct && save.review[exercise.id]) reviewExercise(save, exercise.id, correct);
      else if (!correct) recordMistake(save, exercise.id, exerciseIndex.get(exercise.id)?.lesson.concepts ?? []);
      persist();
    },
  };
}

function complete(summary, title, description, next, showAccuracy = false) {
  cleanPanel();
  showPanel('Session results', title, true);
  updateCourse();
  const missed = summary.results.filter(item => !item.correct || item.tries > 1)
    .flatMap(result => {
      const entry = exerciseIndex.get(result.id);
      return entry ? [{ ...entry, result }] : [];
    });
  const rows = missed.length ? `<details class="worked-example"><summary>Review ${missed.length} ${missed.length === 1 ? 'question' : 'questions'}</summary>
    ${missed.map(({ exercise, lesson, result }) => {
      const prose = javaProseRenderer(exercise.code, lesson.example.code);
      return `<article class="tile answer-review">
      <strong>${prose(exercise.prompt)}</strong>
      ${!result.correct ? `<div><span>Your answer</span><pre>${escape(formatAnswer(exercise, result.answer ?? null))}</pre></div>` : ''}
      <div><span>Correct answer</span><pre>${escape(formatAnswer(exercise))}</pre></div>
      <p>${prose(exercise.explanation)}</p>
      <small>${escape(lesson.title)} · ${escape(lesson.source)}</small>
      <button class="button compact" data-review="${exercise.id}">Practise this question</button>
      </article>`;
    }).join('')}</details>` : '';
  const groups = new Map();
  for (const result of summary.results) {
    const concepts = exerciseIndex.get(result.id)?.lesson.concepts ?? [];
    for (const concept of concepts) {
      const counts = groups.get(concept) ?? [0, 0];
      counts[1]++;
      if (result.correct) counts[0]++;
      groups.set(concept, counts);
    }
  }
  const accuracy = showAccuracy ? `<details class="worked-example"><summary>Accuracy by concept</summary><div class="rows">
    ${[...groups].map(([name, [correct, total]]) => `<div class="row"><span>${escape(name)}</span><em>${correct} / ${total}</em></div>`).join('')}</div></details>` : '';
  content.innerHTML = `<p class="intro">${escape(description)}</p>` + resultsMarkup(summary, next && (next.button ?? 'Next checkpoint'), accuracy + rows);
  for (const answer of content.querySelectorAll('.answer-review')) markGlossaryTerms(answer);
  nextAction = next && (() => goTo(next.id));
}

function goTo(id) {
  if (byId.has(id)) startLesson(id);
  else startBoss(id);
}

function checkpoint(id, title, number) {
  const state = status(id);
  const label = { available: 'Available', completed: 'Complete', perfect: 'Complete', revision: 'Review due' }[state];
  return { id, title, number, state, label };
}

function settingsMarkup() {
  const settings = save.settings;
  const groups = [...new Set(themes.map(theme => theme.group))];
  const themeOptions = groups.map(group => `<optgroup label="${escape(group)}">${themes.filter(theme => theme.group === group)
    .map(({ id, name }) => `<option value="${escape(id)}" ${settings.theme === id ? 'selected' : ''}>${escape(name)}</option>`).join('')}</optgroup>`).join('');
  const range = (key, label) => `<label class="field"><span>${label} <output data-value="${key}">${Math.round(settings[key] * 100)}%</output></span>
    <input type="range" data-setting="${key}" min="0" max="1" step=".05" value="${settings[key]}"></label>`;
  const check = (key, label) => `<label><input type="checkbox" data-setting="${key}" ${settings[key] ? 'checked' : ''}> ${label}</label>`;
  const select = (key, label, options) => `<label class="field"><span>${label}</span><select data-setting="${key}">
    ${options.map(([id, text]) => `<option value="${id}" ${settings[key] === id ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`;
  return `<fieldset><legend>Appearance</legend>
    <label class="field" for="theme-select"><span>Theme</span>
      <select id="theme-select" data-setting="theme">${themeOptions}</select>
    </label>
    <div class="theme-preview" aria-hidden="true">
      <span class="theme-swatch"></span><span class="theme-swatch"></span>
      <span class="theme-swatch"></span><span class="theme-swatch"></span>
    </div></fieldset>
    <fieldset class="settings-grid"><legend>Sound</legend>
    ${range('master','Master volume')}${range('music','Music')}${range('sfx','Sound effects')}${range('ambience','Ambience')}${check('mute','Mute all audio')}
    </fieldset>
    <fieldset class="settings-grid"><legend>Display and access</legend>
    ${check('reducedMotion','Reduce motion')}${check('contrast','Increase contrast')}
    ${select('textSize','Text size',[['normal','Standard'],['large','Large'],['larger','Larger']])}
    </fieldset>
    <fieldset><legend>Save file</legend>
    <p class="muted">Importing a save replaces your current progress. Export a copy first if you want to keep both.</p>
    <div class="panel-actions"><button class="button" data-action="export">Export save</button>
      <button class="button" data-action="import">Import save</button>
      <button class="button danger" data-action="reset">Reset progress</button>
      <input id="save-import" type="file" accept="application/json,.json" hidden></div></fieldset>`;
}

function bindSettings() {
  for (const input of content.querySelectorAll('[data-setting]')) {
    const key = input.dataset.setting;
    input.addEventListener('input', () => {
      const value = input.type === 'checkbox' ? input.checked : settingKeys.includes(key) ? Number(input.value) : input.value;
      save.settings[key] = value;
      const output = content.querySelector(`[data-value="${key}"]`);
      if (output) output.textContent = Math.round(value * 100) + '%';
      applySettings();
      persist();
    });
  }
  content.querySelector('#save-import').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 2_000_000) throw new Error('The save file is too large.');
      const imported = importSave(await file.text());
      save = imported;
      persist();
      applySettings();
      updateCourse();
      open('settings');
      say('Save imported.');
    } catch (error) { say(error.message); }
  };
}

function resetMarkup() {
  cleanPanel();
  showPanel('Save file', 'Reset study progress?');
  content.innerHTML = `<p>This clears checkpoints, revision and settings on this device. You can export a backup first.</p>
    <div class="panel-actions"><button class="button" data-action="export">Export backup</button><button class="button" data-action="settings">Cancel</button>
    <button class="button danger" data-action="confirm-reset">Reset all progress</button></div>`;
}

function libraryMarkup() {
  return `
    <label class="field" for="reference-query"><span>Find a Java concept</span><input id="reference-query" type="search" placeholder="Try overriding, locking or wildcards"></label>
    <div class="panel-actions"><button class="button" data-action="revision">Revision</button><button class="button" data-action="close">Course route</button></div>
    <div id="reference-results" class="rows"></div>`;
}

function bindLibrary() {
  const input = content.querySelector('#reference-query');
  const results = content.querySelector('#reference-results');
  const referenceProse = javaProseRenderer();
  function draw() {
    const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const comparisons = referenceComparisons.filter(item => terms.every(term =>
      [item.title, item.summary, ...item.rows.flat()].join(' ').toLowerCase().includes(term)));
    const comparisonMarkup = comparisons.map(item => `<details class="worked-example"><summary>${escape(item.title)}</summary>
      <p>${referenceProse(item.summary)}</p><div class="table-scroll"><table><thead><tr>${item.headers.map(cell => `<th scope="col">${referenceProse(cell)}</th>`).join('')}</tr></thead>
      <tbody>${item.rows.map(row => `<tr><th scope="row">${referenceProse(row[0])}</th>${row.slice(1).map(cell => `<td>${referenceProse(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="muted">Related checkpoints · ${item.lessons.map(id => escape(byId.get(id)?.title ?? id)).join(' · ')}</p></details>`).join('');
    const matches = allLessons.filter(lesson => {
      const text = [lesson.title, lesson.objective, ...lesson.concepts, ...lesson.walkthrough, ...lesson.steps, lesson.practiceDetail].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    const lessonMarkup = matches.map(lesson => {
      const prose = javaProseRenderer(lesson.example.code);
      return `<details class="worked-example"><summary>${escape(lesson.title)} · ${lesson.week ? 'W' + lesson.week : 'Basics'}</summary>
        <p><strong>${prose(lesson.concepts.join(' · '))}</strong></p>
        ${walkthroughMarkup(lesson, prose)}
        <pre class="q-code">${escape(lesson.example.code)}</pre><p>${prose(lesson.example.note)}</p>
        ${lesson.practiceDetail ? `<p><strong>In practice</strong> ${prose(lesson.practiceDetail)}</p>` : ''}
        ${conceptNotesMarkup(lesson, prose)}
        <small class="muted">${escape(lesson.source)}</small>
        <div class="panel-actions"><button class="button compact" data-review="${lesson.exercises[0].id}">Practise</button>
        <button class="button compact" data-checkpoint="${lesson.id}">Go to checkpoint</button></div>
      </details>`;
    }).join('');
    results.innerHTML = comparisonMarkup + lessonMarkup || '<p class="muted">No matching concepts.</p>';
  }
  input.oninput = draw;
  draw();
}

function revisionMarkup() {
  const due = dueReviews(save).filter(item => exerciseIndex.has(item.id));
  const missed = Object.entries(save.review).filter(([id, item]) => exerciseIndex.has(id) && item.misses).sort((a, b) => b[1].misses - a[1].misses);
  const bookmarks = save.bookmarks.filter(id => exerciseIndex.has(id));
  const row = id => {
    const { exercise, lesson } = exerciseIndex.get(id);
    const prose = javaProseRenderer(exercise.code, lesson.example.code);
    const section = lesson.week ? 'Week ' + lesson.week : 'Java from zero';
    return `<button class="row" data-review="${id}"><span><strong>${prose(exercise.prompt)}</strong><small>${section} · ${escape(lesson.title)}</small></span><em>Practise</em></button>`;
  };
  const list = (label, ids, empty) => `<details class="week-info" ${ids.length ? 'open' : ''}><summary>${label} · ${ids.length}</summary>
    <div class="rows">${ids.map(row).join('') || '<p class="muted">' + empty + '</p>'}</div></details>`;
  return `<div class="grid-actions">
    <button class="button primary" data-action="mixed-review">Mixed practice</button><button class="button" data-action="library">Search Java reference</button>
    ${due.length ? '<button class="button" data-action="due-review">Start due revision</button>' : ''}
    ${missed.length ? '<button class="button" data-action="weak-review">Practise weakest concepts</button>' : ''}
    </div>
    ${list('Due now', due.map(item => item.id), 'No scheduled questions are due.')}
    ${list('Earlier mistakes', missed.map(([id]) => id), 'Questions you miss will appear here.')}
    ${list('Bookmarks', bookmarks, 'Bookmark questions while you study to revisit them here.')}`;
}

function startReview(ids) {
  const questions = ids.map(id => exerciseIndex.get(id)?.exercise).filter(Boolean);
  if (!questions.length) return;
  cleanPanel();
  audio.setScene('revision');
  activeSession = launchLearning({ questions, kind: 'Revision', title: 'Practice questions',
    ui: sessionTools({ mode: 'revision', finish: summary => {
      if (summary.score) save.stats.reviews++;
      persist();
      complete(summary, 'Revision complete', 'Future practice is scheduled according to your answers.');
    } }),
  });
}

function examMarkup() {
  return `<p class="intro">Original IOOP2 practice. You will see scores and explanations after you finish.</p>
    <form>
      <div class="settings-grid">
        <label class="field" for="exam-scope">Source<select id="exam-scope" name="scope">
          <option value="weeks">Selected weeks</option><option value="all">Entire course</option><option value="weak">Previously incorrect</option>
          <option value="weakest">Weakest concepts</option><option value="mixed">Mixed practice</option></select></label>
        <label class="field" for="exam-count">Questions<select id="exam-count" name="count">
          ${[10,25,50,100].map(count => `<option>${count}</option>`).join('')}</select></label>
        <label class="field" for="exam-time">Timer<select id="exam-time" name="seconds">
          <option value="0">Untimed</option><option value="600">10 minutes</option><option value="1500">25 minutes</option><option value="2700">45 minutes</option></select></label>
      </div>
      <fieldset class="settings-grid"><legend>Weeks</legend>${weeks.map(({ topic, week }) => `<label><input type="checkbox" name="week" value="${week}" ${week === 1 ? 'checked' : ''}> ${week} · ${topic}</label>`).join('')}</fieldset>
      <div class="panel-actions"><button class="button primary" type="submit">Start examination <span aria-hidden="true">→</span></button></div>
    </form>`;
}

function setupExam(event) {
  event.preventDefault();
  const fields = new FormData(event.target);
  const scope = fields.get('scope');
  const count = Number(fields.get('count'));
  const selected = fields.getAll('week').map(Number);
  const weak = Object.entries(save.review).filter(([id, value]) => exerciseIndex.get(id)?.lesson.week > 0 && value.misses);
  const weakness = new Set(weak.sort((a,b) => b[1].misses - a[1].misses).slice(0, 12).flatMap(([id]) => exerciseIndex.get(id).lesson.concepts));
  const source = scope === 'weak' ? weak.map(([id]) => exerciseIndex.get(id).exercise) : lessons
    .filter(lesson => scope === 'weeks' ? selected.includes(lesson.week) :
      scope === 'weakest' ? lesson.concepts.some(concept => weakness.has(concept)) : true)
    .flatMap(lesson => lesson.exercises);
  const questions = sample(source, count);
  if (!questions.length) { say('No questions match that selection.'); return; }
  cleanPanel();
  audio.setScene('quiet');
  activeSession = launchLearning({ questions, kind: 'Practice examination', title: 'IOOP2 examination', delayed: true,
    seconds: Number(fields.get('seconds')),
    ui: sessionTools({ finish: summary => {
      save.exams.push({ score: summary.score, total: summary.total, at: Date.now() });
      save.exams = save.exams.slice(-50);
      persist();
      complete(summary, 'Examination results', 'Review the explanations and return to the concepts that need more practice.', null, true);
    } }),
  });
}

game.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const { action, checkpoint, review } = button.dataset;
  if (!(action || checkpoint || review)) return;
  audio.unlock();
  audio.play('press');
  if (checkpoint) goTo(checkpoint);
  if (review) startReview([review]);
  if (pageViews.has(action)) open(action);
  if (action === 'next-checkpoint') {
    const next = nextObjective();
    if (next) goTo(next.id);
  }
  if (action === 'beginner-checkpoint') goTo((nextBeginner() ?? beginnerLessons[0]).id);
  if (action === 'continuous-course') startContinuous();
  if (action === 'reset') resetMarkup();
  if (action === 'confirm-reset') {
    save = freshSave();
    persist();
    closePanel({ focus: false });
    applySettings();
    for (const section of find('#course-route').querySelectorAll('details')) section.open = false;
    updateCourse();
    focusCourse();
  }
  if (action === 'close') closePanel();
  if (action === 'next') nextAction?.();
  if (action === 'mixed-review') startReview(sample(lessons.flatMap(lesson => lesson.exercises), 6).map(item => item.id));
  if (action === 'due-review') startReview(dueReviews(save).slice(0, 8).map(item => item.id));
  if (action === 'weak-review') startReview(Object.entries(save.review).sort((a,b) => b[1].misses - a[1].misses).slice(0,8).map(([id]) => id));
  if (action === 'export') downloadJson(exportSave(save), 'astro-java-save.json');
  if (action === 'import') content.querySelector('#save-import')?.click();
});

panel.addEventListener('cancel', event => { event.preventDefault(); closePanel(); });
window.addEventListener('hashchange', () => {
  if (panel.open) closePanel({ keepRoute: true, focus: false });
  restoreRoute();
});
restoreRoute();
movementPreference.addEventListener('change', applySettings);
function markActivity() { activeInputAt = Date.now(); }
game.addEventListener('pointerdown', () => { markActivity(); audio.unlock(); }, { passive: true });
game.addEventListener('pointerover', event => {
  const button = event.target.closest?.('button:not(:disabled)');
  if (button && !button.contains(event.relatedTarget)) audio.play('hover');
}, { passive: true });
game.addEventListener('input', markActivity, { passive: true });
document.addEventListener('keydown', () => { markActivity(); audio.unlock(); }, { passive: true });
window.addEventListener('pagehide', persist);
setInterval(() => {
  const now = Date.now();
  const studying = !document.hidden && activeSession && now - activeInputAt < 90_000;
  if (studying) save.stats.studyMs += Math.min(5000, now - lastStudyTick);
  if (studying) persist();
  lastStudyTick = now;
}, 5000);
