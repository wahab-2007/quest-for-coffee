export function createCurriculum(lessons) {
  const ordered = lessons.toSorted((a, b) => a.week - b.week || a.id.localeCompare(b.id));
  const byId = new Map(ordered.map(lesson => [lesson.id, lesson]));
  const exerciseIndex = new Map();
  for (const lesson of ordered) {
    for (const exercise of lesson.exercises) exerciseIndex.set(exercise.id, { exercise, lesson });
  }
  return {
    ordered, byId, exerciseIndex,
    inWeek: week => ordered.filter(lesson => lesson.week === week),
  };
}

export function sample(items, count, random = Math.random) {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function cumulative(lessons, count) {
  const pool = lessons.flatMap(lesson => lesson.exercises.slice(-2));
  return sample(pool, count);
}
