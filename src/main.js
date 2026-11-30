import '@fontsource/pixelify-sans/latin-700.css';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './exercises/exercises.css';
import './ui/style.css';
import { curriculum } from './curriculum/index.js';
import { referenceComparisons } from './curriculum/reference.js';
import { areas } from './game/campus.js';
import { cumulative, sample } from './curriculum/model.js';
import { createWorld } from './game/world.js';
import { createAudio } from './systems/audio.js';
import { mountCursor } from './systems/cursor.js';
import {
  freshSave, loadSave, storeSave, exportSave, importSave, completeLesson, completeBoss,
  claimChest, purchaseCosmetic, recordMistake, reviewExercise, dueReviews, lessonStatus,
  weekUnlocked, levelFor, earnedAchievements, catalog, completeRevision,
} from './systems/save.js';
import { bean, displayNumber, downloadJson, escape, npcs, shell, weeks } from './ui/shell.js';
import { launchLearning, rewardMarkup } from './ui/learning.js';

const root = document.querySelector('#app');
root.innerHTML = shell();
const find = selector => root.querySelector(selector);
const game = find('#game');
const panel = find('#panel');
const content = find('#panel-content');
const canvas = find('#campus');
const { ordered: lessons, byId, exerciseIndex } = curriculum;
const status = id => save.chests[id] ? 'opened' : lessonStatus(save, id, lessons);
const isAvailable = id => status(id) !== 'locked';
const finished = id => Boolean(save.lessons[id] || save.bosses[id]);
const countFinished = () => lessons.filter(item => finished(item.id)).length;
const settingKeys = ['master', 'music', 'sfx', 'ambience', 'sensitivity'];
const movementPreference = matchMedia('(prefers-reduced-motion: reduce)');
const hasProgress = () => Boolean(save.stats.sessions || countFinished() || save.beans || Object.keys(save.drafts).length);
let save = loadSave();
let currentArea = 'JMS Learning Hub';
let currentWeek = 1;
let activePanel = '';
let activeSession;
let nextAction;
let playing = false;
let toastTimer;
let storageWarning = false;
let lastStudyTick = Date.now();
let activeInputAt = Date.now();
let movingSinceSave = false;
let stepsAt = 0;
let lastAreaKey;

const audio = createAudio(save.settings);
const cursor = mountCursor(game, save.settings);
const world = createWorld(canvas, {
  onInteract: interact,
  onArea: (id, name, week) => {
    currentArea = name ?? id;
    currentWeek = week ?? currentWeek;
    if (playing && id !== lastAreaKey) {
      if (id.includes('-interior') && !lastAreaKey?.includes('-interior')) audio.play('doorOpen');
      if (!id.includes('-interior') && lastAreaKey?.includes('-interior')) audio.play('doorClose');
      lastAreaKey = id;
      const district = id.split('-interior')[0];
      if (!save.explored.includes(district)) { save.explored.push(district); persist(); }
      if (!panel.open) audio.setScene(worldScene());
    }
    updateHud();
  },
  onMove: () => {
    if (!playing) return;
    movingSinceSave = true;
    if (performance.now() - stepsAt > 260) { stepsAt = performance.now(); audio.play('step'); }
  },
  statusFor: status,
  canVisitWeek: week => save.mode === 'explore' || weekUnlocked(save, week),
  lessonCounts: week => curriculum.inWeek(week).length,
});

applySettings();
showTitle();
restoreRoute();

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
  const settings = { ...save.settings, reducedMotion: save.settings.reducedMotion || movementPreference.matches };
  audio.configure(settings);
  cursor.configure(settings);
  world.setWeather(settings.weather);
  audio.setWeather(settings.weather);
  world.setLighting?.(settings.lighting);
  world.setCosmetic(save.cosmetic);
  world.setMotion(settings.reducedMotion || save.mode === 'focus');
  game.dataset.contrast = settings.contrast;
  game.dataset.motion = settings.reducedMotion || save.mode === 'focus';
  document.documentElement.dataset.text = settings.textSize;
}

function worldScene() {
  if (!playing || save.mode === 'focus') return 'quiet';
  if (/library/i.test(currentArea)) return 'library';
  if (/fraser|union/i.test(currentArea)) return 'coffee';
  if (save.settings.lighting === 'night') return 'night';
  return 'campus';
}

function route(path = '') {
  const target = path ? '#' + path : location.pathname + location.search;
  history.replaceState(null, '', target);
}

function restoreRoute() {
  const [section, id] = location.hash.slice(1).split('/');
  if (!section) return;
  if (section === 'settings' || section === 'credits') { open(section); return; }
  if (section === 'lesson' && byId.has(id) && isAvailable(id)) {
    enter(save.mode, { restoring: true });
    startLesson(id);
    return;
  }
  if (section === 'boss' && /^boss-[1-9]$|^final$/.test(id) && isAvailable(id)) {
    enter(save.mode, { restoring: true });
    startBoss(id);
    return;
  }
  if (['campus', 'map', 'library', 'revision', 'exam', 'progress', 'shop', 'collection', 'pause'].includes(section)) {
    enter(save.mode, { restoring: true });
    if (section !== 'campus') open(section);
    return;
  }
  route('');
}

function showTitle() {
  playing = false;
  game.dataset.view = 'title';
  find('#title').hidden = false;
  find('#hud').hidden = true;
  find('[data-action="continue"]').hidden = !hasProgress();
  find('[data-action="new"]').classList.toggle('primary', !hasProgress());
  world.placeAt('w1-01');
  world.start('title');
  audio.setScene('quiet');
}

function enter(mode = 'adventure', { restoring = false } = {}) {
  playing = true;
  save.mode = mode;
  if (!restoring) save.stats.sessions++;
  game.dataset.view = 'campus';
  find('#title').hidden = true;
  find('#hud').hidden = false;
  if (!world.restorePosition(save.location)) world.placeAt(save.position);
  world.start(mode);
  applySettings();
  updateHud();
  audio.setScene(worldScene());
  route('campus');
  persist();
  canvas.focus({ preventScroll: true });
}

function updateHud() {
  if (!playing) return;
  const progress = levelFor(save.lifetimeBeans);
  const active = nextObjective();
  find('#hud-stats').innerHTML = `<span>${bean} <span id="hud-beans">${displayNumber(save.beans)}</span></span>
    <span title="${escape(progress.rank)}">LV ${progress.level}</span>
    <span>${Math.round(100 * countFinished() / Math.max(1, lessons.length))}%</span>`;
  const week = currentWeek;
  find('#area-card').innerHTML = `<strong>${escape(currentArea)}</strong><small>${week ? 'Week ' + week + ' · ' : ''}${escape(active?.title ?? 'Campus collection')}</small>`;
}

function nextObjective() {
  for (const [index, week] of weeks.entries()) {
    const lesson = curriculum.inWeek(index + 1).find(item => !finished(item.id));
    if (lesson && isAvailable(lesson.id)) return lesson;
    const id = 'boss-' + (index + 1);
    if (isAvailable(id) && !finished(id)) return { id, title: week[2] };
  }
  if (isAvailable('final') && !finished('final')) return { id: 'final', title: 'The Final Compiler' };
  return null;
}

function rememberLocation() {
  if (!playing) return;
  save.location = world.getPosition();
  movingSinceSave = false;
}

function showPanel(label, title) {
  if (!panel.open) {
    rememberLocation();
    persist();
    world.stop();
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

function closePanel({ resume = true, keepRoute = false } = {}) {
  if (!panel.open) return;
  cleanPanel();
  panel.close();
  activePanel = '';
  if (resume) {
    if (playing) world.start(save.mode);
    audio.setScene(worldScene());
    audio.play('menuClose');
    if (playing) canvas.focus({ preventScroll: true });
  }
  if (!keepRoute) route(playing ? 'campus' : '');
  updateHud();
}

function open(view) {
  cleanPanel();
  activePanel = view;
  const pages = {
    map: ['Adventure', 'Campus checkpoints', mapMarkup],
    pause: ['Game menu', 'Take a breather', pauseMarkup],
    revision: ['University Library', 'Revision desk', revisionMarkup],
    library: ['University Library', 'Java reference', libraryMarkup],
    settings: ['Preferences', 'Settings', settingsMarkup],
    credits: ['Quest for Coffee', 'Credits', creditsMarkup],
    progress: ['Study record', 'Progress', progressMarkup],
    shop: ['Queen Margaret Union', 'Coffee shop', shopMarkup],
    collection: ['Field notes', 'Collection book', collectionMarkup],
    exam: ['Examination hall', 'Practice examinations', examMarkup],
  };
  const page = pages[view];
  if (!page) return;
  showPanel(page[0], page[1]);
  content.innerHTML = page[2]();
  route(view);
  if (view === 'library' || view === 'revision') audio.setScene('library');
  else if (view === 'shop') audio.setScene('coffee');
  if (view === 'settings') bindSettings();
  if (view === 'library') bindLibrary();
  if (view === 'exam') content.querySelector('form').onsubmit = setupExam;
}

function interact(kind, id) {
  if (!playing || panel.open) return;
  if (kind === 'lesson') startLesson(id);
  if (kind === 'boss' || kind === 'final') startBoss(id);
  if (kind === 'shop') open('shop');
  if (kind === 'library') open('library');
  if (kind === 'npc') showNpc(id);
  if (kind === 'chest') {
    const reward = claimChest(save, id);
    if (!reward) { say('You already opened this chest.'); return; }
    persist();
    updateHud();
    audio.play('chest');
    world.pose?.('receive');
    say(`Campus treasure discovered · +${reward} beans`);
  }
}

function showNpc(id) {
  const [name, dialogue, destination, label] = npcs[id] ?? npcs.mocha;
  const greeting = id === 'mocha' && finished('w1-01') ? 'Your first lesson is complete. Try explaining the example aloud before you move on.' : dialogue;
  showPanel('Campus conversation', name);
  content.innerHTML = `<div class="tutor-note"><span class="tutor-icon" aria-hidden="true"></span><p>${escape(greeting)}</p></div>
    <div class="panel-actions"><button class="button primary" data-action="${destination}">${escape(label)}</button></div>`;
  audio.play('dialogue');
}

function startLesson(id) {
  const lesson = byId.get(id);
  if (!lesson || !isAvailable(id)) { say('Complete the previous checkpoint to open this lesson.'); return; }
  cleanPanel();
  save.position = id;
  activePanel = 'lesson';
  route('lesson/' + id);
  audio.setScene('lesson');
  world.pose?.('think');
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

function startBoss(id, delayed = false) {
  if (!isAvailable(id)) { say('Finish the earlier checkpoints before taking this challenge.'); return; }
  const final = id === 'final';
  const week = Number(id.slice(-1));
  const boss = final ? 'The Final Compiler' : weeks[week - 1][2];
  if (!delayed) {
    cleanPanel();
    activePanel = 'boss';
    showPanel(final ? 'Final course challenge' : `Week ${week} · Weekly challenge`, boss);
    content.innerHTML = `<p class="intro">Score at least 70% to clear the challenge. In guided practice you can retry questions or ask for hints.</p>
      <div class="grid-actions"><button class="button primary" id="boss-guided">Guided challenge</button><button class="button" id="boss-exam">Exam conditions</button></div>`;
    content.querySelector('#boss-guided').onclick = () => launch(false);
    content.querySelector('#boss-exam').onclick = () => launch(true);
    route('boss/' + id);
  } else launch(true);

  function launch(exam) {
    cleanPanel();
    activePanel = 'boss';
    save.position = id;
    audio.setScene(final ? 'final' : 'boss');
    world.pose?.('challenge');
    const pool = final
      ? weeks.flatMap((_, i) => [...cumulative(curriculum.inWeek(i + 1), 1), ...sample(curriculum.challengeBank[i + 1], 2)])
      : [...cumulative(curriculum.inWeek(week), 6), ...curriculum.challengeBank[week]];
    activeSession = launchLearning({
      questions: pool, kind: final ? 'Final course challenge' : 'Weekly challenge', title: boss, bossId: id, delayed: exam,
      ui: sessionTools({ finish: summary => {
        const reward = completeBoss(save, id, summary);
        const passed = summary.score / summary.total >= .7;
        persist();
            complete(summary, reward, passed ? 'Challenge cleared' : 'Challenge results',
          passed ? 'Your reward is in the collection book.' : 'Try the corrections below, then return for another attempt.',
          passed ? nextObjective() : { id, title: 'Retry challenge' }, 'boss');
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
    show: showPanel, content, save: draft, finish,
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
  showPanel('Session results', title);
  updateHud();
  const missed = summary.results.filter(item => !item.correct || item.tries > 1).map(item => exerciseIndex.get(item.id)).filter(Boolean);
  const rows = missed.length ? `<details class="worked-example"><summary>Review ${missed.length} ${missed.length === 1 ? 'question' : 'questions'}</summary>
    ${missed.map(({ exercise, lesson }) => `<article class="tile"><strong>${escape(exercise.prompt)}</strong><p>${escape(exercise.explanation)}</p>
      <small>${escape(lesson.title)} · ${escape(lesson.source)}</small><button class="button compact" data-review="${exercise.id}">Practise this question</button></article>`).join('')}</details>` : '';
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
  content.innerHTML = `<p class="intro">${escape(description)}</p>` + rewardMarkup(summary, reward, next ? (label === 'boss' && !finished(next.id) && next.title === 'Retry challenge' ? 'Retry challenge' : 'Next checkpoint') : '', accuracy + rows);
  nextAction = next && (() => goTo(next.id, save.mode === 'focus'));
  if (reward) {
    audio.play(label === 'boss' ? 'bossWin' : 'lesson');
    world.pose?.(label === 'boss' ? 'celebrate' : 'receive');
    say(`+${reward} coffee beans`);
  }
}

function goTo(id, skipWalk = false) {
  if (!isAvailable(id)) { say('This checkpoint is locked.'); return; }
  closePanel();
  if (skipWalk) {
    world.placeAt(id);
    if (byId.has(id)) startLesson(id);
    else startBoss(id);
    return;
  }
  world.navigate(id);
  canvas.focus({ preventScroll: true });
}

function labelFor(id) {
  return ({ locked: 'Locked', available: 'Available', completed: 'Complete', perfect: 'Mastered', revision: 'Review due' })[status(id)] ?? 'Available';
}

function checkpointRow(id, label, small = '') {
  return `<button class="row" data-checkpoint="${id}" ${!isAvailable(id) ? 'disabled' : ''}>
    <span><strong>${escape(label)}</strong>${small ? `<small>${escape(small)}</small>` : ''}</span>
    <em>${labelFor(id)}</em></button>`;
}

function mapMarkup() {
  const objective = nextObjective();
  return `
    <div class="panel-actions map-tools">
      ${objective ? `<button class="button primary" data-checkpoint="${objective.id}">Go to next checkpoint <span aria-hidden="true">→</span></button>` : ''}
      <button class="button" data-action="toggle-mode">${save.mode === 'adventure' ? 'Free exploration' : 'Return to Adventure'}</button>
      <button class="button" data-action="focus">${save.mode === 'focus' ? 'Continue Focus Mode' : 'Focus Mode'}</button>
    </div>
    <div class="campus-sketch" aria-label="Campus overview">${areas.map(area => `<button class="sketch-district"
      style="grid-column:${area.grid[0] + 1};grid-row:${area.grid[1] + 1}"
      data-district="${area.id}" ${save.mode !== 'explore' && !weekUnlocked(save, area.week) ? 'disabled' : ''}><small>W${area.week}</small>
      <span>${escape(area.short)}</span></button>`).join('')}</div>
    <div class="week-list">${weeks.map(([area, title, boss], i) => {
      const week = i + 1;
      const units = curriculum.inWeek(week);
      return `<details class="week-info" ${objective?.id.startsWith('w' + week + '-') || objective?.id === 'boss-' + week ? 'open' : ''}>
        <summary><span class="week-number">${String(week).padStart(2, '0')}</span><span><strong>${title}</strong> <small>· ${area}</small></span></summary>
        <div class="rows">${units.map(lesson => checkpointRow(lesson.id, lesson.title, lesson.concepts.join(' · '))).join('')}
        ${checkpointRow('boss-' + week, boss, 'Weekly challenge')}</div></details>`;
    }).join('')}</div>
    ${checkpointRow('final', 'The Final Compiler', 'Gilbert Scott Building · Cumulative challenge')}`;
}

function pauseMarkup() {
  return `<div class="grid-actions">${[
    ['close', 'Resume'], ['map', 'Adventure map'], ['focus', 'Focus Mode'], ['library', 'Java library'],
    ['revision', 'Revision desk'], ['exam', 'Practice examinations'], ['progress', 'Progress'],
    ['collection', 'Collection book'], ['shop', 'Coffee shop'], ['settings', 'Settings'], ['export', 'Export save'], ['title', 'Main menu'],
  ].map(([id, label]) => `<button class="button ${id === 'close' ? 'primary' : ''}" data-action="${id}">${label}</button>`).join('')}</div>`;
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
    ${check('cursor','Animated RGB cursor')}${check('gesture','Circular cursor gesture')}${range('sensitivity', 'Gesture sensitivity')}
    ${check('reducedMotion','Reduce motion')}${check('contrast','Increase contrast')}
    ${select('textSize','Text size',[['normal','Standard'],['large','Large'],['larger','Larger']])}
    ${select('lighting','Lighting',[['cycle','Day and night cycle'],['morning','Morning'],['afternoon','Afternoon'],['sunset','Sunset'],['night','Night']])}
    ${select('weather','Weather',[['off','Off'],['auto','Glasgow cycle'],['clear','Clear'],['rain','Rain'],['wind','Wind'],['leaves','Falling leaves']])}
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
      if (key === 'lighting' || key === 'weather') audio.setScene(worldScene());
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
      updateHud();
      if (!playing) showTitle();
      world.stop();
      open('settings');
      say('Save imported.');
    } catch (error) { say(error.message); }
  };
}

function resetMarkup() {
  cleanPanel();
  showPanel('Save file', 'Reset your adventure?');
  content.innerHTML = `<p>This clears checkpoints, beans, cosmetics, revision and settings on this device. You can export a backup first.</p>
    <div class="panel-actions"><button class="button" data-action="export">Export backup</button><button class="button" data-action="settings">Cancel</button>
    <button class="button danger" data-action="confirm-reset">Reset all progress</button></div>`;
}

function creditsMarkup() {
  return `<p class="intro">Quest for Coffee is an independent study game set on a fictionalised Gilmorehill campus.</p>
    <div class="tile"><h3>Course material</h3><p>University of Glasgow IOOP2, COMPSCI 2001, Weeks 1–9. The game uses original learning activities and practice exams.</p></div>
    <div class="tile"><h3>Art and sound</h3><p>Original canvas pixel art and synthesised Web Audio. Pixelify Sans and Atkinson Hyperlegible Next are released under the SIL Open Font License.</p></div>`;
}

function libraryMarkup() {
  return `
    <label class="field" for="reference-query"><span>Find a Java concept</span><input id="reference-query" type="search" placeholder="Try overriding, locking or wildcards"></label>
    <div class="panel-actions"><button class="button" data-action="revision">Revision desk</button><button class="button" data-action="map">Curriculum</button></div>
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
      const text = [lesson.title, lesson.objective, ...lesson.concepts, ...lesson.steps].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    const lessonMarkup = matches.map(lesson =>
      `<details class="worked-example"><summary>${escape(lesson.title)} · W${lesson.week}</summary>
        <p><strong>${escape(lesson.concepts.join(' · '))}</strong></p>
        ${lesson.steps.map(step => `<p>${escape(step)}</p>`).join('')}
        <pre class="q-code">${escape(lesson.example.code)}</pre><p>${escape(lesson.example.note)}</p>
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
    <div class="rows">${weeks.map(([, title], index) => {
      const units = curriculum.inWeek(index + 1);
      return `<div class="row"><span>Week ${index + 1} · ${title}</span><em>${units.filter(item => finished(item.id)).length} / ${units.length}</em></div>`;
    }).join('')}</div>
    ${weakest.length ? `<div><h3>Concepts to revisit</h3><div class="rows">${weakest.map(([id]) => `<button class="row" data-review="${id}">${escape(exerciseIndex.get(id).lesson.concepts[0])}<em>Review</em></button>`).join('')}</div></div>` : ''}
    <div class="panel-actions"><button class="button" data-action="collection">Achievements and collection</button></div>`;
}

function shopMarkup() {
  return `<p class="intro">${bean} ${displayNumber(save.beans)} spendable beans</p><div class="collection-grid">
    <article class="tile"><h3>Classic Traffic Cone</h3><p>The original orange cone with a white reflective stripe.</p>
    ${save.cosmetic === 'classic' ? '<small>Equipped</small>' : '<button class="button compact" data-equip="classic">Equip</button>'}</article>
    ${catalog.map(item => {
      const owned = save.inventory.includes(item.id);
      const equipped = save.cosmetic === item.id;
      const control = owned ? item.equipable && !equipped ? `<button class="button compact" data-equip="${item.id}">Equip</button>` :
        `<small>${equipped ? 'Equipped' : 'Collected'}</small>` : `<button class="button compact" data-purchase="${item.id}" ${save.beans < item.cost ? 'disabled' : ''}>Buy · ${item.cost} beans</button>`;
      return `<article class="tile"><h3>${escape(item.name)}</h3><p>${escape(item.description)}</p>${control}</article>`;
    }).join('')}</div>`;
}

function collectionMarkup() {
  const achievements = earnedAchievements(save, lessons);
  const found = save.inventory.filter(id => id.startsWith('found-'));
  const badges = save.inventory.filter(id => id.startsWith('badge-'));
  return `<div class="panel-actions"><button class="button primary" data-action="shop">Visit the coffee shop</button></div>
    <h3>Campus finds · ${found.length}</h3><div class="collection-grid">
      ${found.map(id => `<div class="tile"><h3>Campus keepsake</h3><small>${escape(id.replace('found-', 'Chest '))}</small></div>`).join('') || '<p class="muted">Find treasure chests as you explore campus.</p>'}
    </div><h3>Challenge badges · ${badges.length} / 10</h3><div class="collection-grid">
      ${[...weeks.map((week, index) => ['badge-boss-' + (index + 1), week[2]]), ['badge-final', 'The Final Compiler']]
        .map(([id,title]) => `<div class="tile"><h3>${badges.includes(id) ? '✦' : '◇'} ${title}</h3><small>${badges.includes(id) ? 'Earned' : 'Undiscovered'}</small></div>`).join('')}
    </div><h3>Achievements · ${achievements.length}</h3><div class="collection-grid">
      ${achievements.map(item => `<div class="tile"><h3>✦ ${escape(item.name)}</h3><small>${escape(item.description)}</small></div>`).join('') || '<p class="muted">Complete your first checkpoint to earn First Sip.</p>'}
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
      <fieldset class="settings-grid"><legend>Weeks</legend>${weeks.map(([, title], i) => `<label><input type="checkbox" name="week" value="${i+1}" ${i===0 ? 'checked' : ''}> ${i+1} · ${title}</label>`).join('')}</fieldset>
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

const pageActions = new Set(['map','pause','revision','library','settings','credits','progress','shop','collection','exam']);
game.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const { action, checkpoint, review, equip, purchase, district } = button.dataset;
  if (!(action || checkpoint || review || equip || purchase || district)) return;
  audio.unlock();
  audio.play('press');
  if (checkpoint) goTo(checkpoint, save.mode === 'focus');
  if (review) startReview([review]);
  if (district) {
    closePanel();
    world.navigate(district);
  }
  if (equip && (equip === 'classic' || save.inventory.includes(equip))) {
    save.cosmetic = equip;
    applySettings();
    persist();
    open('shop');
  }
  if (purchase && purchaseCosmetic(save, purchase)) {
    persist();
    open('shop');
    updateHud();
    world.pose?.('drink');
    audio.play('purchase');
  }
  if (pageActions.has(action)) open(action);
  if (action === 'continue') enter(save.mode);
  if (action === 'new') hasProgress() ? resetMarkup() : enter();
  if (action === 'reset') resetMarkup();
  if (action === 'confirm-reset') {
    save = freshSave();
    persist();
    closePanel({ resume: false });
    showTitle();
    applySettings();
    enter();
  }
  if (action === 'title') { rememberLocation(); persist(); closePanel({ resume: false }); route(''); showTitle(); }
  if (action === 'close') closePanel();
  if (action === 'interact') world.interact();
  if (action === 'next') nextAction?.();
  if (action === 'toggle-mode') {
    const mode = save.mode === 'adventure' ? 'explore' : 'adventure';
    closePanel();
    enter(mode, { restoring: true });
    say(mode === 'explore' ? 'Free exploration · All outdoor regions are open' : 'Adventure mode');
  }
  if (action === 'focus') {
    const next = nextObjective();
    if (!next) { open('revision'); return; }
    save.mode = 'focus';
    applySettings();
    persist();
    goTo(next.id, true);
  }
  if (action === 'mixed-review') startReview(sample(lessons.flatMap(lesson => lesson.exercises), 6).map(item => item.id));
  if (action === 'due-review') startReview(dueReviews(save).slice(0, 8).map(item => item.id));
  if (action === 'weak-review') startReview(Object.entries(save.review).sort((a,b) => b[1].misses - a[1].misses).slice(0,8).map(([id]) => id));
  if (action === 'export') {
    rememberLocation();
    downloadJson(exportSave(save), 'quest-for-coffee-save.json');
  }
  if (action === 'import') content.querySelector('#save-import')?.click();
  if (action === 'sound-test') { world.pose?.('drink'); audio.play('brew'); }
});

panel.addEventListener('cancel', event => { event.preventDefault(); closePanel(); });
document.addEventListener('keydown', event => {
  if (!playing || event.repeat || event.ctrlKey || event.metaKey || event.altKey || panel.open) return;
  if (event.key.toLowerCase() === 'm') { event.preventDefault(); open('map'); }
  if (event.key === 'Escape') { event.preventDefault(); open('pause'); }
});
for (const button of root.querySelectorAll('[data-dir]')) {
  const direction = button.dataset.dir.split(',').map(Number);
  button.onpointerdown = event => {
    button.setPointerCapture(event.pointerId);
    world.setDirection(...direction);
  };
  button.onpointerup = button.onpointercancel = button.onlostpointercapture = () => world.setDirection(0,0);
}
window.addEventListener('hashchange', () => {
  if (panel.open) closePanel({ resume: false, keepRoute: true });
  if (location.hash) restoreRoute();
  else showTitle();
});
movementPreference.addEventListener('change', applySettings);
function markActivity() { activeInputAt = Date.now(); }
game.addEventListener('pointerdown', () => { markActivity(); audio.unlock(); }, { passive: true });
game.addEventListener('pointerover', event => {
  const button = event.target.closest?.('button:not(:disabled)');
  if (button && !button.contains(event.relatedTarget)) audio.play('hover');
}, { passive: true });
game.addEventListener('input', markActivity, { passive: true });
document.addEventListener('keydown', () => { markActivity(); audio.unlock(); }, { passive: true });
window.addEventListener('pagehide', () => { if (playing) { rememberLocation(); persist(); } });
setInterval(() => {
  const now = Date.now();
  const studying = !document.hidden && activeSession && now - activeInputAt < 90_000;
  if (studying) save.stats.studyMs += Math.min(5000, now - lastStudyTick);
  if (movingSinceSave) rememberLocation();
  if (studying || playing) persist();
  lastStudyTick = now;
}, 5000);
