import '@fontsource-variable/atkinson-hyperlegible-next';
import './exercises/exercises.css';
import './ui/style.css';
import './map/trail.css';
import { curriculum } from './curriculum/index.js';
import { referenceComparisons } from './curriculum/reference.js';
import { landmarks, checkpointWeek } from './map/landmarks.js';
import { mapMarkup, updateMap } from './map/board.js';
import { cumulative, sample } from './curriculum/model.js';
import { createAudio } from './systems/audio.js';
import {
  freshSave, loadSave, storeSave, exportSave, importSave, completeLesson, completeBoss,
  recordMistake, reviewExercise, dueReviews, lessonStatus,
  weekUnlocked, levelFor, earnedAchievements, completeRevision,
} from './systems/save.js';
import { bean, displayNumber, downloadJson, escape, shell } from './ui/shell.js';
import { formatAnswer, launchLearning, rewardMarkup } from './ui/learning.js';

const root = document.querySelector('#app');
root.innerHTML = shell(mapMarkup());
const find = selector => root.querySelector(selector);
const game = find('#game');
const panel = find('#panel');
const content = find('#panel-content');
const { ordered: lessons, byId, exerciseIndex } = curriculum;
const status = id => lessonStatus(save, id, lessons);
const isAvailable = id => status(id) !== 'locked';
const finished = id => Boolean(save.lessons[id] || save.bosses[id]);
const countFinished = () => lessons.filter(item => finished(item.id)).length;
const settingKeys = ['master', 'music', 'sfx', 'ambience'];
const movementPreference = matchMedia('(prefers-reduced-motion: reduce)');
const challengeName = week => `Week ${week} assessment`;
let save = loadSave();
let selectedWeek = save.mapWeek ?? checkpointWeek(save.position);
let activeSession;
let nextAction;
let toastTimer;
let storageWarning = false;
let lastStudyTick = Date.now();
let activeInputAt = Date.now();

const audio = createAudio(save.settings);

applySettings();
updateHud();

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
  game.dataset.pointer = save.settings.pointer;
  game.dataset.contrast = save.settings.contrast;
  game.dataset.motion = save.settings.reducedMotion || movementPreference.matches;
  document.documentElement.dataset.text = save.settings.textSize;
}

function mapScene() {
  const district = landmarks[selectedWeek - 1].id;
  if (district === 'library') return 'library';
  return ['fraser', 'qmu', 'guu'].includes(district) ? 'coffee' : 'campus';
}

function route(path) {
  history.replaceState(null, '', '#' + path);
}

function restoreRoute() {
  const [section, id] = location.hash.slice(1).split('/');
  if (section === 'lesson' && byId.has(id) && isAvailable(id)) {
    startLesson(id);
  } else if (section === 'boss' && /^(?:boss-[1-9]|final)$/.test(id) && isAvailable(id)) {
    startBoss(id);
  } else if (pageViews.has(section)) {
    open(section);
  } else {
    route('campus');
    audio.setScene(mapScene());
  }
}

function nextObjective() {
  for (const { week } of landmarks) {
    const lesson = curriculum.inWeek(week).find(item => !finished(item.id));
    if (lesson && isAvailable(lesson.id)) return lesson;
    const id = 'boss-' + week;
    if (isAvailable(id) && !finished(id)) return { id, title: challengeName(week), week };
  }
  if (isAvailable('final') && !finished('final')) return { id: 'final', title: 'Final assessment', week: 9 };
  return null;
}

function selectWeek(week) {
  const site = landmarks[week - 1];
  if (!site) return;
  selectedWeek = week;
  save.mapWeek = week;
  if (!save.explored.includes(site.id)) save.explored.push(site.id);
  persist();
  updateHud();
  if (!panel.open) audio.setScene(mapScene());
}

function updateHud() {
  const active = nextObjective();
  const total = countFinished();
  find('#hud-stats').innerHTML = `<span>${bean} <span id="hud-beans">${displayNumber(save.beans)}</span></span>
    <span class="hud-count">${total} / ${lessons.length} lessons</span>`;
  const next = find('#next-checkpoint');
  next.hidden = !active;
  if (active) next.title = active.title;
  const units = curriculum.inWeek(selectedWeek);
  const complete = units.filter(item => finished(item.id)).length;
  const gates = units.map((lesson, index) => checkpoint(lesson.id, lesson.title, index + 1));
  gates.push(checkpoint('boss-' + selectedWeek, challengeName(selectedWeek), 'W'));
  if (selectedWeek === 9) gates.push(checkpoint('final', 'Final assessment', 'F'));
  const checkpoints = gates.map(gate => ({ ...gate, active: gate.id === active?.id }));
  updateMap(game, {
    selectedWeek, activeWeek: active?.week, finished: week => finished('boss-' + week),
    unlocked: week => weekUnlocked(save, week), checkpoints, count: complete, total: units.length,
  });
  find('#route-panel').innerHTML = `
    <div class="district-header">
      <div class="district-meta"><span>Week ${selectedWeek} of 9</span><span>${complete} / ${units.length} lessons</span></div>
      <h2 id="checklist-title">Checkpoint list</h2>
      <progress value="${complete}" max="${units.length}" aria-label="Week lessons completed"></progress>
    </div>
    ${!weekUnlocked(save, selectedWeek) ? '<p class="locked-note">Complete the previous week’s assessment to unlock this section.</p>' : ''}
    <div class="lesson-list">${checkpoints.map(checkpointRow).join('')}</div>`;
}

function showPanel(label, title, learning = false) {
  panel.classList.toggle('learning', learning);
  if (!panel.open) {
    persist();
    panel.showModal();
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
  cleanPanel();
  panel.close();
  audio.setScene(mapScene());
  audio.play('menuClose');
  if (!keepRoute) route('campus');
  if (focus) focusMap();
}

function focusMap() {
  const target = find('#trail-gates [aria-current="step"]') ?? find(`.map-week[data-week="${selectedWeek}"]`);
  target?.focus({ preventScroll: true });
}

const pageViews = new Set(['revision', 'library', 'settings', 'credits', 'progress', 'collection', 'exam']);

function open(view) {
  const pages = {
    revision: ['University Library', 'Revision desk', revisionMarkup],
    library: ['University Library', 'Java reference', libraryMarkup],
    settings: ['Preferences', 'Settings', settingsMarkup],
    credits: ['Quest for Coffee', 'Credits', creditsMarkup],
    progress: ['Study record', 'Progress', progressMarkup],
    collection: ['Study record', 'Achievements', collectionMarkup],
    exam: ['Examination', 'Practice examinations', examMarkup],
  };
  const page = pages[view];
  if (!page) return;
  cleanPanel();
  showPanel(page[0], page[1]);
  content.innerHTML = page[2]();
  route(view);
  if (view === 'library' || view === 'revision') audio.setScene('library');
  if (view === 'settings') bindSettings();
  if (view === 'library') bindLibrary();
  if (view === 'exam') content.querySelector('form').onsubmit = setupExam;
}

function startLesson(id) {
  const lesson = byId.get(id);
  if (!lesson || !isAvailable(id)) { say('Complete the previous checkpoint to open this lesson.'); return; }
  cleanPanel();
  save.position = id;
  selectWeek(lesson.week);
  route('lesson/' + id);
  audio.setScene('lesson');
  const draft = save.drafts[id];
  activeSession = launchLearning({
    lesson, questions: lesson.exercises, kind: `Week ${lesson.week} · Lesson ${Number(id.split('-')[1])}`,
    title: lesson.title, draft: isDraft(draft, lesson) ? draft : undefined,
    ui: sessionTools({
      draft: data => { save.drafts[id] = data; persist(); },
      finish: summary => {
        delete save.drafts[id];
        const reward = completeLesson(save, id, summary);
        persist();
        complete(summary, reward, 'Lesson complete', lesson.concepts.join(' · '), nextObjective(), 'lesson');
      },
    }),
  });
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
  if (!isAvailable(id)) { say('Finish the earlier checkpoints before taking this challenge.'); return; }
  const final = id === 'final';
  const week = Number(id.slice(-1));
  const name = final ? 'Final assessment' : challengeName(week);
  selectWeek(final ? 9 : week);
  cleanPanel();
  showPanel(final ? 'IOOP2' : landmarks[week - 1].name, name);
  content.innerHTML = `<p class="intro">Score at least 70% to clear the challenge. In guided practice you can retry questions or ask for hints.</p>
      <div class="grid-actions"><button class="button primary" id="boss-guided">Guided challenge</button><button class="button" id="boss-exam">Exam conditions</button></div>`;
  content.querySelector('#boss-guided').onclick = () => launch(false);
  content.querySelector('#boss-exam').onclick = () => launch(true);
  route('boss/' + id);

  function launch(exam) {
    cleanPanel();
    save.position = id;
    audio.setScene(final ? 'final' : 'boss');
    const pool = final
      ? landmarks.flatMap((_, i) => [...cumulative(curriculum.inWeek(i + 1), 1), ...sample(curriculum.challengeBank[i + 1], 2)])
      : [...cumulative(curriculum.inWeek(week), 6), ...curriculum.challengeBank[week]];
    activeSession = launchLearning({
      questions: pool, kind: final ? 'Cumulative assessment' : `Week ${week} assessment`, title: name, delayed: exam,
      ui: sessionTools({ finish: summary => {
        const reward = completeBoss(save, id, summary);
        const passed = summary.score / summary.total >= .7;
        persist();
        complete(summary, reward, passed ? 'Assessment passed' : 'Assessment results',
          passed ? 'Your result has been added to your progress.' : 'Try the corrections below, then return for another attempt.',
          passed ? nextObjective() : { id, title: 'Retry assessment' }, 'boss');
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
        if (exercise.type === 'bug' || exercise.type === 'fix') save.stats.debugCorrect++;
      }
      if (mode === 'revision' || correct && save.review[exercise.id]) reviewExercise(save, exercise.id, correct);
      else if (!correct) recordMistake(save, exercise.id, exerciseIndex.get(exercise.id)?.lesson.concepts ?? []);
      persist();
    },
  };
}

function complete(summary, reward, title, description, next, label) {
  cleanPanel();
  showPanel('Session results', title, true);
  updateHud();
  const missed = summary.results.filter(item => !item.correct || item.tries > 1)
    .flatMap(result => {
      const entry = exerciseIndex.get(result.id);
      return entry ? [{ ...entry, result }] : [];
    });
  const rows = missed.length ? `<details class="worked-example"><summary>Review ${missed.length} ${missed.length === 1 ? 'question' : 'questions'}</summary>
    ${missed.map(({ exercise, lesson, result }) => `<article class="tile answer-review">
      <strong>${escape(exercise.prompt)}</strong>
      ${!result.correct ? `<div><span>Your answer</span><pre>${escape(formatAnswer(exercise, result.answer ?? null))}</pre></div>` : ''}
      <div><span>Correct answer</span><pre>${escape(formatAnswer(exercise))}</pre></div>
      <p>${escape(exercise.explanation)}</p>
      <small>${escape(lesson.title)} · ${escape(lesson.source)}</small>
      <button class="button compact" data-review="${exercise.id}">Practise this question</button>
      </article>`).join('')}</details>` : '';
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
  const accuracy = label === 'exam' ? `<details class="worked-example"><summary>Accuracy by concept</summary><div class="rows">
    ${[...groups].map(([name, [correct, total]]) => `<div class="row"><span>${escape(name)}</span><em>${correct} / ${total}</em></div>`).join('')}</div></details>` : '';
  content.innerHTML = `<p class="intro">${escape(description)}</p>` + rewardMarkup(summary, reward, next ? (label === 'boss' && !finished(next.id) && next.title === 'Retry assessment' ? 'Retry assessment' : 'Next checkpoint') : '', accuracy + rows);
  nextAction = next && (() => goTo(next.id));
  if (reward) {
    audio.play(label === 'boss' ? 'bossWin' : 'lesson');
    say(`+${reward} coffee beans`);
  }
}

function goTo(id) {
  if (!isAvailable(id)) { say('This checkpoint is locked.'); return; }
  if (byId.has(id)) startLesson(id);
  else startBoss(id);
}

function labelFor(id) {
  return ({ locked: 'Locked', available: 'Available', completed: 'Complete', perfect: 'Mastered', revision: 'Review due' })[status(id)] ?? 'Available';
}

function checkpoint(id, name, position) {
  const number = String(position).padStart(typeof position === 'number' ? 2 : 1, '0');
  return { id, name, number, status: labelFor(id), state: status(id), locked: !isAvailable(id), complete: finished(id) };
}

function checkpointRow(gate) {
  return `<button class="lesson-row" type="button" data-checkpoint="${gate.id}" ${gate.locked ? 'disabled' : ''}>
    <span class="lesson-number" aria-hidden="true">${gate.number}</span><strong>${escape(gate.name)}</strong>
    <span class="lesson-status" data-state="${gate.state}">${gate.status}</span></button>`;
}

function settingsMarkup() {
  const settings = save.settings;
  const range = (key, label) => `<label class="field"><span>${label} <output data-value="${key}">${Math.round(settings[key] * 100)}%</output></span>
    <input type="range" data-setting="${key}" min="0" max="1" step=".05" value="${settings[key]}"></label>`;
  const check = (key, label) => `<label><input type="checkbox" data-setting="${key}" ${settings[key] ? 'checked' : ''}> ${label}</label>`;
  const select = (key, label, options) => `<label class="field"><span>${label}</span><select data-setting="${key}">
    ${options.map(([id, text]) => `<option value="${id}" ${settings[key] === id ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`;
  return `<fieldset class="settings-grid"><legend>Sound</legend>
    ${range('master','Master volume')}${range('music','Music')}${range('sfx','Sound effects')}${range('ambience','Ambience')}${check('mute','Mute all audio')}
    <button type="button" class="button compact" data-action="sound-test">Play sound sample</button></fieldset>
    <fieldset class="settings-grid"><legend>Display and access</legend>
    ${select('pointer','Campus pointer',[['system','System pointer'],['cone','Traffic cone']])}
    ${check('reducedMotion','Reduce motion')}${check('contrast','Increase contrast')}
    ${select('textSize','Text size',[['normal','Standard'],['large','Large'],['larger','Larger']])}
    </fieldset>
    <fieldset><legend>Save file</legend>
    <p class="muted">Importing a save replaces your current progress. Export a copy first if you want to keep both.</p>
    <div class="panel-actions"><button class="button" data-action="export">Export save</button>
      <button class="button" data-action="import">Import save</button>
      <button class="button danger" data-action="reset">Reset progress</button><button class="button" data-action="credits">Credits</button>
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
      selectedWeek = save.mapWeek ?? checkpointWeek(save.position);
      persist();
      applySettings();
      updateHud();
      open('settings');
      say('Save imported.');
    } catch (error) { say(error.message); }
  };
}

function resetMarkup() {
  cleanPanel();
  showPanel('Save file', 'Reset study progress?');
  content.innerHTML = `<p>This clears checkpoints, beans, cosmetics, revision and settings on this device. You can export a backup first.</p>
    <div class="panel-actions"><button class="button" data-action="export">Export backup</button><button class="button" data-action="settings">Cancel</button>
    <button class="button danger" data-action="confirm-reset">Reset all progress</button></div>`;
}

function creditsMarkup() {
  return `<p class="intro">Quest for Coffee is an independent study game set on a fictionalised Gilmorehill campus.</p>
    <div class="tile"><h3>Course material</h3><p>University of Glasgow IOOP2, COMPSCI 2001, Weeks 1–9. The game uses original learning activities and practice exams.</p></div>
    <div class="tile"><h3>Art and sound</h3><p>Original campus illustrations and synthesised Web Audio. Atkinson Hyperlegible Next is released under the SIL Open Font License.</p></div>`;
}

function libraryMarkup() {
  return `
    <label class="field" for="reference-query"><span>Find a Java concept</span><input id="reference-query" type="search" placeholder="Try overriding, locking or wildcards"></label>
    <div class="panel-actions"><button class="button" data-action="revision">Revision desk</button><button class="button" data-action="close">Campus map</button></div>
    <div id="reference-results" class="rows"></div>`;
}

function bindLibrary() {
  const input = content.querySelector('#reference-query');
  const results = content.querySelector('#reference-results');
  function draw() {
    const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const comparisons = referenceComparisons.filter(item => terms.every(term =>
      [item.title, item.summary, ...item.rows.flat()].join(' ').toLowerCase().includes(term)));
    const comparisonMarkup = comparisons.map(item => `<details class="worked-example"><summary>${escape(item.title)}</summary>
      <p>${escape(item.summary)}</p><div class="table-scroll"><table><thead><tr>${item.headers.map(cell => `<th scope="col">${escape(cell)}</th>`).join('')}</tr></thead>
      <tbody>${item.rows.map(row => `<tr><th scope="row">${escape(row[0])}</th>${row.slice(1).map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="muted">Related checkpoints · ${item.lessons.map(id => escape(byId.get(id)?.title ?? id)).join(' · ')}</p></details>`).join('');
    const matches = lessons.filter(lesson => {
      const text = [lesson.title, lesson.objective, ...lesson.concepts, ...lesson.steps, lesson.practiceDetail].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    const lessonMarkup = matches.map(lesson =>
      `<details class="worked-example"><summary>${escape(lesson.title)} · W${lesson.week}</summary>
        <p><strong>${escape(lesson.concepts.join(' · '))}</strong></p>
        ${lesson.steps.map(step => `<p>${escape(step)}</p>`).join('')}
        <pre class="q-code">${escape(lesson.example.code)}</pre><p>${escape(lesson.example.note)}</p>
        ${lesson.practiceDetail ? `<p><strong>In practice</strong> ${escape(lesson.practiceDetail)}</p>` : ''}
        <small class="muted">${escape(lesson.source)}</small>
        <div class="panel-actions"><button class="button compact" data-review="${lesson.exercises[0].id}">Practise</button>
        ${isAvailable(lesson.id) ? `<button class="button compact" data-checkpoint="${lesson.id}">Go to checkpoint</button>` : ''}</div>
      </details>`).join('');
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
    return `<button class="row" data-review="${id}"><span><strong>${escape(exercise.prompt)}</strong><small>Week ${lesson.week} · ${escape(lesson.title)}</small></span><em>Practise</em></button>`;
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
  audio.setScene('library');
  activeSession = launchLearning({ questions, kind: 'Revision desk', title: 'A second look',
    ui: sessionTools({ mode: 'revision', finish: summary => {
      const reward = summary.score ? completeRevision(save) : 0;
      persist();
      complete(summary, reward, 'Revision complete', 'The revision desk schedules future practice according to your answers.', null, 'revision');
    } }),
  });
}

function progressMarkup() {
  const rank = levelFor(save.lifetimeBeans);
  const completed = countFinished();
  const accuracy = save.stats.answers ? Math.round(100 * save.stats.correct / save.stats.answers) : 0;
  const first = save.stats.firstAnswers ? Math.round(100 * save.stats.firstCorrect / save.stats.firstAnswers) : 0;
  const mastered = lessons.filter(lesson => save.lessons[lesson.id]?.mastered).length;
  const metrics = [
    ['Checkpoints', completed + ' / ' + lessons.length], ['Mastered', mastered],
    ['Answers', save.stats.answers], ['Overall accuracy', accuracy + '%'], ['First-attempt accuracy', first + '%'],
    ['Active study', Math.floor(save.stats.studyMs / 60000) + ' min'], ['Lifetime beans', displayNumber(save.lifetimeBeans)],
    ['Revision sessions', save.stats.reviews], ['Practice exams', save.exams.length],
  ];
  const weakest = Object.entries(save.review).filter(([id, value]) => exerciseIndex.has(id) && value.misses)
    .sort((a,b) => b[1].misses - a[1].misses).slice(0,5);
  return `<div class="tile"><h3>LV ${rank.level} · ${rank.rank}</h3><progress value="${rank.progress}" max="1" aria-label="Progress to next level"></progress></div>
    <div class="stats-grid">${metrics.map(([label,value]) => `<div class="tile"><small>${label}</small><strong class="big">${value}</strong></div>`).join('')}</div>
    <div class="rows">${landmarks.map(({ topic: title }, index) => {
      const units = curriculum.inWeek(index + 1);
      return `<div class="row"><span>Week ${index + 1} · ${title}</span><em>${units.filter(item => finished(item.id)).length} / ${units.length}</em></div>`;
    }).join('')}</div>
    ${weakest.length ? `<div><h3>Concepts to revisit</h3><div class="rows">${weakest.map(([id]) => `<button class="row" data-review="${id}">${escape(exerciseIndex.get(id).lesson.concepts[0])}<em>Review</em></button>`).join('')}</div></div>` : ''}
    <div class="panel-actions"><button class="button" data-action="exam">Practice examination</button><button class="button" data-action="collection">Achievements</button></div>`;
}

function collectionMarkup() {
  const achievements = earnedAchievements(save, lessons);
  const badges = [
    ...landmarks.map(({ week }) => ['badge-boss-' + week, challengeName(week)]),
    ['badge-final', 'Final assessment'],
  ].filter(([id]) => save.inventory.includes(id));
  return `<h3>Assessment badges</h3><div class="collection-grid">
      ${badges.map(([, title]) => `<div class="tile"><h3>${title}</h3></div>`).join('') || '<p class="muted">Pass an assessment to earn a badge.</p>'}
    </div><h3>Achievements</h3><div class="collection-grid">
      ${achievements.map(item => `<div class="tile"><h3>${escape(item.name)}</h3><small>${escape(item.description)}</small></div>`).join('') || '<p class="muted">Complete your first checkpoint to earn First Sip.</p>'}
    </div>`;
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
      <fieldset class="settings-grid"><legend>Weeks</legend>${landmarks.map(({ topic: title }, i) => `<label><input type="checkbox" name="week" value="${i+1}" ${i===0 ? 'checked' : ''}> ${i+1} · ${title}</label>`).join('')}</fieldset>
      <div class="panel-actions"><button class="button primary" type="submit">Start examination <span aria-hidden="true">→</span></button></div>
    </form>`;
}

function setupExam(event) {
  event.preventDefault();
  const fields = new FormData(event.target);
  const scope = fields.get('scope');
  const count = Number(fields.get('count'));
  const selected = fields.getAll('week').map(Number);
  const weak = Object.entries(save.review).filter(([id, value]) => exerciseIndex.has(id) && value.misses);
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
      complete(summary, 0, 'Examination results', 'Review the explanations and return to the concepts that need more practice.', null, 'exam');
    } }),
  });
}

game.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const { action, checkpoint, review, week } = button.dataset;
  if (!(action || checkpoint || review || week)) return;
  audio.unlock();
  audio.play('press');
  if (week) selectWeek(Number(week));
  if (checkpoint) goTo(checkpoint);
  if (review) startReview([review]);
  if (pageViews.has(action)) open(action);
  if (action === 'next-checkpoint') {
    const next = nextObjective();
    if (next) goTo(next.id);
  }
  if (action === 'reset') resetMarkup();
  if (action === 'confirm-reset') {
    save = freshSave();
    closePanel({ focus: false });
    applySettings();
    selectWeek(1);
    focusMap();
  }
  if (action === 'close') closePanel();
  if (action === 'next') nextAction?.();
  if (action === 'mixed-review') startReview(sample(lessons.flatMap(lesson => lesson.exercises), 6).map(item => item.id));
  if (action === 'due-review') startReview(dueReviews(save).slice(0, 8).map(item => item.id));
  if (action === 'weak-review') startReview(Object.entries(save.review).sort((a,b) => b[1].misses - a[1].misses).slice(0,8).map(([id]) => id));
  if (action === 'export') downloadJson(exportSave(save), 'quest-for-coffee-save.json');
  if (action === 'import') content.querySelector('#save-import')?.click();
  if (action === 'sound-test') audio.play('brew');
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
