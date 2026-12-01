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
const utcDay = time => new Date(time).toISOString().slice(0, 10);

export const catalog = [
  { id: 'mint', name: 'Mint Traffic Cone', cost: 140, description: 'Cool mint plastic with a white reflective stripe.', equipable: true },
  { id: 'berry', name: 'Berry Traffic Cone', cost: 190, description: 'A raspberry-red cone for late walks across campus.', equipable: true },
  { id: 'reflective', name: 'Reflective Traffic Cone', cost: 290, description: 'A pale silver cone that looks at home under the street lights.', equipable: true },
  { id: 'gold', name: 'Golden Traffic Cone', cost: 520, description: 'A gleaming cone with an amber brim.', equipable: true },
  { id: 'espresso', name: 'Espresso Cup', cost: 70, description: 'A small, thick-walled ceramic cup.', equipable: false },
  { id: 'flat-white', name: 'Flat White', cost: 90, description: 'A quiet study break with a fern in the milk foam.', equipable: false },
  { id: 'moka-pot', name: 'Moka Pot', cost: 180, description: 'An eight-sided stovetop brewer.', equipable: false },
  { id: 'french-press', name: 'French Press', cost: 230, description: 'A glass brewer with a polished plunger.', equipable: false },
  { id: 'golden-bean', name: 'Golden Bean', cost: 390, description: 'A rare brass coffee bean for the display case.', equipable: false },
];

export function freshSave() {
  return {
    version: VERSION,
    beans: 0,
    lifetimeBeans: 0,
    lessons: {},
    bosses: {},
    chests: {},
    inventory: [],
    cosmetic: 'classic',
    review: {},
    drafts: {},
    bookmarks: [],
    exams: [],
    explored: [],
    settings: {
      master: 0.65, music: 0.3, sfx: 0.6, ambience: 0.35, mute: false,
      pointer: 'system',
      reducedMotion: false, contrast: false, textSize: 'normal', weather: 'off', lighting: 'cycle',
    },
    position: 'w1-01',
    mapWeek: undefined,
    location: undefined,
    mode: 'adventure',
    stats: {
      sessions: 0, studyMs: 0, answers: 0, correct: 0, firstAnswers: 0, firstCorrect: 0,
      debugCorrect: 0, reviews: 0, streakDays: 0, lastStudy: 0, lastRevisionReward: '',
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

function sanitiseLocation(value) {
  if (!record(value) || !Number.isFinite(value.x) || !Number.isFinite(value.y)) return undefined;
  const location = { x: value.x, y: value.y };
  if (safeKey(value.room)) location.room = value.room;
  if (value.floor === 0 || value.floor === 1) location.floor = value.floor;
  return location;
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
  if (!Number.isSafeInteger(raw.beans) || !Number.isSafeInteger(raw.lifetimeBeans)
      || raw.beans < 0 || raw.lifetimeBeans < raw.beans
      || !record(raw.lessons) || !record(raw.bosses) || !record(raw.settings)) {
    throw new Error('The save file is missing valid progress data.');
  }

  const save = freshSave();
  save.beans = raw.beans;
  save.lifetimeBeans = raw.lifetimeBeans;
  save.lessons = sanitiseEntries(raw.lessons, value => sanitiseScore(value, true));
  save.bosses = Object.fromEntries(Object.entries(sanitiseEntries(raw.bosses, sanitiseScore))
    .filter(([id, result]) => /^(?:boss-[1-9]|final)$/.test(id) && result.score / result.total >= 0.7));
  save.chests = sanitiseEntries(raw.chests, value => value === true ? true : undefined);
  save.inventory = safeIds(raw.inventory);
  save.cosmetic = catalog.some(item => item.id === raw.cosmetic && item.equipable) && save.inventory.includes(raw.cosmetic)
    ? raw.cosmetic
    : 'classic';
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
  save.explored = safeIds(raw.explored);

  for (const setting of ['master', 'music', 'sfx', 'ambience']) {
    save.settings[setting] = decimal(raw.settings[setting], save.settings[setting]);
  }
  for (const setting of ['mute', 'reducedMotion', 'contrast']) {
    if (typeof raw.settings[setting] === 'boolean') save.settings[setting] = raw.settings[setting];
  }
  save.settings.pointer = choose(raw.settings.pointer, ['system', 'cone'], 'system');
  save.settings.textSize = choose(raw.settings.textSize, ['normal', 'large', 'larger'], 'normal');
  save.settings.weather = choose(raw.settings.weather, ['off', 'auto', 'clear', 'rain', 'wind', 'leaves'], 'off');
  save.settings.lighting = choose(raw.settings.lighting, ['auto', 'cycle', 'morning', 'afternoon', 'day', 'sunset', 'night'], 'cycle');
  save.position = safeKey(raw.position) ? raw.position : save.position;
  save.mapWeek = Number.isInteger(raw.mapWeek) && raw.mapWeek >= 1 && raw.mapWeek <= 9 ? raw.mapWeek : undefined;
  save.location = sanitiseLocation(raw.location);
  save.mode = choose(raw.mode, ['adventure', 'explore', 'focus'], save.mode);
  for (const metric of ['sessions', 'studyMs', 'answers', 'correct', 'firstAnswers', 'firstCorrect', 'debugCorrect', 'reviews', 'streakDays']) {
    save.stats[metric] = count(raw.stats?.[metric]);
  }
  save.stats.correct = Math.min(save.stats.correct, save.stats.answers);
  save.stats.firstCorrect = Math.min(save.stats.firstCorrect, save.stats.firstAnswers);
  save.stats.lastStudy = count(raw.stats?.lastStudy, MAX_TIME);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.stats?.lastRevisionReward ?? '')) save.stats.lastRevisionReward = raw.stats.lastRevisionReward;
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

function award(save, amount) {
  const value = Math.min(amount, Number.MAX_SAFE_INTEGER - save.lifetimeBeans);
  save.beans += value;
  save.lifetimeBeans += value;
  return value;
}

export function completeLesson(save, id, details = {}, now = Date.now()) {
  if (!safeKey(id)) return 0;
  const total = count(details.total, 100);
  const score = count(details.score, total);
  if (!total) return 0;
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
  const knownCorrect = Math.min(firstCorrect, score - revealed);
  const practiceCorrect = Math.max(0, score - revealed - knownCorrect);
  const base = previous ? 0 : 40 + 10 * knownCorrect + 5 * practiceCorrect;
  return award(save, base + (mastered && !previous?.mastered ? 20 : 0));
}

export function completeBoss(save, id, details = {}, now = Date.now()) {
  if (!/^(?:boss-[1-9]|boss-final|final)$/.test(id)) return 0;
  const total = count(details.total, 100);
  const score = count(details.score, total);
  if (!total || score / total < 0.7) return 0;
  const key = id === 'boss-final' ? 'final' : id;
  const previous = save.bosses[key];
  if (!previous || score / total > previous.score / previous.total) save.bosses[key] = { score, total, at: now };
  if (previous) return 0;
  const token = 'badge-' + key;
  if (!save.inventory.includes(token)) save.inventory.push(token);
  return award(save, key === 'final' ? 500 : 250);
}

export function claimChest(save, id) {
  if (!safeKey(id) || save.chests[id]) return 0;
  save.chests[id] = true;
  const seed = [...id].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const item = id.startsWith('chest-') ? 'found-' + id.slice(6) : 'found-' + id;
  if (!save.inventory.includes(item)) save.inventory.push(item);
  return award(save, 5 + seed % 11);
}

export function purchaseCosmetic(save, id) {
  const item = catalog.find(entry => entry.id === id);
  if (!item || save.beans < item.cost || save.inventory.includes(id)) return false;
  save.beans -= item.cost;
  save.inventory.push(id);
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

export function completeRevision(save, profileId = 'daily', now = Date.now()) {
  if (!safeKey(profileId)) return 0;
  save.stats.reviews++;
  const today = utcDay(now);
  if (save.stats.lastRevisionReward === today) return 0;
  save.stats.lastRevisionReward = today;
  return award(save, 25);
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

// Lifetime thresholds are rounded to beans. Fifty is reachable through a strong course run.
const threshold = level => Math.round(60 * (level - 1) + 4.6 * (level - 1) ** 2);
const ranks = [
  [50, 'Master of Java'], [40, 'Coffee Connoisseur'], [30, 'Caffeine Architect'],
  [20, 'Senior Barista'], [15, 'Java Brewer'], [10, 'Espresso Enthusiast'],
  [5, 'Coffee Apprentice'], [1, 'Decaf Beginner'],
];

export function levelFor(lifetimeBeans) {
  const beans = count(lifetimeBeans);
  let level = 1;
  while (level < 50 && threshold(level + 1) <= beans) level++;
  const floor = threshold(level);
  const next = threshold(Math.min(50, level + 1));
  return { level, rank: ranks.find(([min]) => level >= min)[1], progress: level === 50 ? 1 : (beans - floor) / (next - floor), next, floor };
}

export function earnedAchievements(save, allLessons = []) {
  const completed = Object.values(save.lessons);
  const mastered = completed.filter(lesson => lesson.mastered).length;
  const weekTwo = allLessons.filter(lesson => lesson.week === 2);
  const completedWeeks = Object.keys(save.bosses).filter(id => /^boss-[1-9]$/.test(id)).length;
  const achievements = [
    ['first-sip', 'First Sip', 'Complete your first lesson.', completed.length > 0],
    ['freshly-brewed', 'Freshly Brewed', 'Complete your first academic week.', completedWeeks > 0],
    ['full-cup', 'Full Cup', 'Complete a lesson without a mistake.', mastered > 0],
    ['debugger', 'Debugger', 'Correct ten programming bugs.', save.stats.debugCorrect >= 10],
    ['object-collector', 'Object Collector', 'Master every Week 2 lesson.', weekTwo.length > 0 && weekTwo.every(lesson => save.lessons[lesson.id]?.mastered)],
    ['compile-clean', 'Compile Clean', 'Earn full marks on a weekly boss.', Object.values(save.bosses).some(result => result.score === result.total)],
    ['campus-explorer', 'Campus Explorer', 'Discover nine areas of Gilmorehill.', save.explored.length >= 9],
    ['bean-collector', 'Bean Collector', 'Earn 1,000 lifetime beans.', save.lifetimeBeans >= 1000],
    ['review-regular', 'Review Regular', 'Finish five revision sessions.', save.stats.reviews >= 5],
    ['coffee-scholar', 'Coffee Scholar', 'Complete all nine academic weeks.', completedWeeks === 9],
    ['java-master', 'Java Master', 'Complete the final and master at least 90% of the course.', !!save.bosses.final && allLessons.length > 0 && mastered >= allLessons.length * 0.9],
  ];
  return achievements.filter(([, , , earned]) => earned).map(([id, name, description]) => ({ id, name, description }));
}
