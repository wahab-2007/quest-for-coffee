import { themes } from '../ui/themes.js';

const SAVE_KEY = 'quest-for-coffee.save.v1';
const BACKUP_KEY = 'quest-for-coffee.backup.v1';
const VERSION = 1;
const DAY = 86_400_000;
const REVIEW_INTERVALS = [1, 3, 7, 14];
const MAX_SAVE_SIZE = 2_000_000;
const MAX_TIME = 8.64e15;
const safeKey = key => typeof key === 'string' && /^[a-z0-9][a-z0-9._-]{0,95}$/i.test(key)
  && key !== 'prototype' && !Object.hasOwn(Object.prototype, key);
const record = value => value && typeof value === 'object' && !Array.isArray(value);
const count = (value, limit = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && value >= 0 ? Math.min(value, limit) : 0;
const decimal = (value, fallback = 0, max = 1) => Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : fallback;
const safeIds = value => Array.isArray(value) ? [...new Set(value.filter(safeKey))].slice(0, 1200) : [];
const safeConcepts = value => Array.isArray(value) ? [...new Set(value
  .filter(label => typeof label === 'string')
  .map(label => label.replace(/\s+/g, ' ').trim().slice(0, 160))
  .filter(Boolean))].slice(0, 30) : [];
const choose = (value, choices, fallback) => choices.includes(value) ? value : fallback;

export function freshSave() {
  return {
    version: VERSION,
    lessons: {},
    bosses: {},
    review: {},
    drafts: {},
    bookmarks: [],
    exams: [],
    settings: {
      master: 0.65, music: 0.3, sfx: 0.6, ambience: 0.35, mute: false,
      reducedMotion: false, contrast: false, textSize: 'normal',
      theme: 'astro',
    },
    stats: {
      sessions: 0, studyMs: 0, answers: 0, correct: 0, firstAnswers: 0, firstCorrect: 0,
      reviews: 0,
    },
  };
}

function sanitiseEntries(raw, sanitise) {
  if (!record(raw)) return {};
  return Object.fromEntries(Object.entries(raw).slice(0, 1600)
    .filter(([id]) => safeKey(id))
    .map(([id, item]) => [id, sanitise(item)])
    .filter(([, item]) => item !== undefined));
}

function sanitiseJson(value, depth = 0) {
  if (value === null || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string') return value.slice(0, 8000);
  if (depth > 8) return null;
  const descend = item => sanitiseJson(item, depth + 1);
  if (Array.isArray(value)) return value.slice(0, 750).map(descend);
  if (record(value)) return sanitiseEntries(value, descend);
  return null;
}

function sanitiseScore(value, withLessonDetails = false) {
  if (!record(value) || !Number.isFinite(value.score)) return undefined;
  const total = count(value.total, 100) || 1;
  const info = { score: decimal(value.score, 0, total), total, at: count(value.at, MAX_TIME) };
  if (withLessonDetails) {
    info.attempts = count(value.attempts, 100_000);
    info.mastered = value.mastered === true;
    info.firstCorrect = count(value.firstCorrect, total);
  }
  return info;
}

export function importSave(text) {
  if (typeof text !== 'string' || text.length > MAX_SAVE_SIZE) throw new Error('The save file is too large.');
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('The save file is not valid JSON.');
  }
  if (!record(raw) || raw.version !== VERSION) throw new Error('This save version is unsupported.');
  if (!record(raw.lessons) || !record(raw.bosses) || !record(raw.settings)) {
    throw new Error('The save file is missing valid progress data.');
  }

  const save = freshSave();
  save.lessons = sanitiseEntries(raw.lessons, value => sanitiseScore(value, true));
  save.bosses = Object.fromEntries(Object.entries(sanitiseEntries(raw.bosses, sanitiseScore))
    .filter(([id, result]) => /^(?:boss-[1-9]|final)$/.test(id) && result.score / result.total >= 0.7));
  save.review = sanitiseEntries(raw.review, value => record(value) ? {
    due: count(value.due, MAX_TIME),
    interval: count(value.interval, REVIEW_INTERVALS.at(-1)),
    streak: count(value.streak, 100_000),
    misses: count(value.misses, 100_000),
    concepts: safeConcepts(value.concepts),
  } : undefined);
  save.drafts = sanitiseEntries(raw.drafts, value => record(value) ? sanitiseJson(value) : undefined);
  save.bookmarks = safeIds(raw.bookmarks);
  save.exams = Array.isArray(raw.exams) ? raw.exams.filter(record).slice(-50).map(item => sanitiseJson(item)) : [];

  for (const setting of ['master', 'music', 'sfx', 'ambience']) {
    save.settings[setting] = decimal(raw.settings[setting], save.settings[setting]);
  }
  for (const setting of ['mute', 'reducedMotion', 'contrast']) {
    if (typeof raw.settings[setting] === 'boolean') save.settings[setting] = raw.settings[setting];
  }
  save.settings.textSize = choose(raw.settings.textSize, ['normal', 'large', 'larger'], 'normal');
  if (themes.some(theme => theme.id === raw.settings.theme)) save.settings.theme = raw.settings.theme;
  for (const metric of ['sessions', 'studyMs', 'answers', 'correct', 'firstAnswers', 'firstCorrect', 'reviews']) {
    save.stats[metric] = count(raw.stats?.[metric]);
  }
  save.stats.correct = Math.min(save.stats.correct, save.stats.answers);
  save.stats.firstCorrect = Math.min(save.stats.firstCorrect, save.stats.firstAnswers);
  return save;
}

export const exportSave = save => JSON.stringify(save, null, 2);

function localStore() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function loadSave(storage = localStore()) {
  for (const key of [SAVE_KEY, BACKUP_KEY]) {
    try {
      const data = storage?.getItem(key);
      if (data) return importSave(data);
    } catch {
      // Fall back to the previous valid save on a corrupted or inaccessible entry.
    }
  }
  return freshSave();
}

export function storeSave(save, storage = localStore()) {
  if (!storage) return false;
  try {
    const next = JSON.stringify(save);
    if (next.length > MAX_SAVE_SIZE) return false;
    const previous = storage.getItem(SAVE_KEY);
    if (previous === next) return true;
    if (previous) {
      try {
        importSave(previous);
        storage.setItem(BACKUP_KEY, previous);
      } catch {
        // Preserve the existing backup when the prior primary entry is invalid.
      }
    }
    storage.setItem(SAVE_KEY, next);
    return true;
  } catch {
    return false;
  }
}

export function completeLesson(save, id, details = {}, now = Date.now()) {
  if (!safeKey(id)) return;
  const total = count(details.total, 100);
  const score = count(details.score, total);
  if (!total) return;
  const firstCorrect = count(details.firstCorrect, score);
  const revealed = count(details.revealed, score);
  const previous = save.lessons[id];
  const mastered = firstCorrect === total && revealed === 0;
  const attempts = (previous?.attempts ?? 0) + Math.max(1, count(details.attempts, 1000));
  const improved = !previous || score / total >= previous.score / previous.total;
  save.lessons[id] = {
    score: improved ? score : previous.score,
    total: improved ? total : previous.total,
    at: now,
    attempts,
    mastered: !!previous?.mastered || mastered,
    firstCorrect: Math.max(previous?.firstCorrect ?? 0, firstCorrect),
  };
}

export function completeBoss(save, id, details = {}, now = Date.now()) {
  if (!/^(?:boss-[1-9]|boss-final|final)$/.test(id)) return false;
  const total = count(details.total, 100);
  const score = count(details.score, total);
  if (!total || score / total < 0.7) return false;
  const key = id === 'boss-final' ? 'final' : id;
  const previous = save.bosses[key];
  if (!previous || score / total > previous.score / previous.total) save.bosses[key] = { score, total, at: now };
  return true;
}

export function recordMistake(save, exerciseId, concepts = [], now = Date.now()) {
  if (!safeKey(exerciseId)) return;
  const previous = save.review[exerciseId];
  save.review[exerciseId] = {
    due: now + 600_000,
    interval: 0,
    streak: 0,
    misses: (previous?.misses ?? 0) + 1,
    concepts: safeConcepts([...(previous?.concepts ?? []), ...[].concat(concepts)]),
  };
}

export function reviewExercise(save, exerciseId, success, now = Date.now()) {
  if (!safeKey(exerciseId)) return;
  if (!success) {
    recordMistake(save, exerciseId, [], now);
    return;
  }
  const previous = save.review[exerciseId];
  const streak = (previous?.streak ?? 0) + 1;
  const interval = REVIEW_INTERVALS[Math.min(streak - 1, REVIEW_INTERVALS.length - 1)];
  save.review[exerciseId] = {
    due: now + interval * DAY, interval, streak,
    misses: previous?.misses ?? 0,
    concepts: previous?.concepts ?? [],
  };
}

export function dueReviews(save, now = Date.now()) {
  return Object.entries(save.review)
    .filter(([, info]) => info.due <= now)
    .sort(([, a], [, b]) => a.due - b.due || b.misses - a.misses)
    .map(([id, info]) => ({ id, ...info }));
}

export function weekUnlocked(save, week) {
  return Number.isInteger(week) && week >= 1 && week <= 9 && (week === 1 || !!save.bosses['boss-' + (week - 1)]);
}

export function lessonStatus(save, id, allLessons) {
  if (id === 'final' || id === 'boss-final') {
    return save.bosses.final ? 'completed'
      : Array.from({ length: 9 }, (_, index) => save.bosses['boss-' + (index + 1)]).every(Boolean) ? 'available' : 'locked';
  }
  const boss = /^boss-([1-9])$/.exec(id);
  if (boss) {
    const done = save.bosses[id];
    if (done) return done.score === done.total ? 'perfect' : 'completed';
    const week = Number(boss[1]);
    const needed = allLessons.filter(lesson => lesson.week === week);
    return weekUnlocked(save, week) && needed.length && needed.every(lesson => save.lessons[lesson.id]) ? 'available' : 'locked';
  }
  const index = allLessons.findIndex(lesson => lesson.id === id);
  if (index < 0) return 'locked';
  const lesson = allLessons[index];
  const completed = save.lessons[id];
  if (completed) {
    const exerciseIds = (lesson.exercises ?? []).map(exercise => typeof exercise === 'string' ? exercise : exercise.id);
    if (exerciseIds.some(key => save.review[key]?.due <= Date.now())) return 'revision';
    return completed.mastered ? 'perfect' : 'completed';
  }
  if (!weekUnlocked(save, lesson.week)) return 'locked';
  const previous = allLessons[index - 1];
  if (previous?.week === lesson.week && !save.lessons[previous.id]) return 'locked';
  if (lesson.prerequisites?.some(key => !save.lessons[key])) return 'locked';
  return 'available';
}
