export function createCurriculum(lessons, challengeBank = {}, practice = {}, walkthroughs = {}) {
  const sorted = lessons.toSorted((a, b) => a.week - b.week || a.id.localeCompare(b.id));
  const ordered = sorted.map((lesson, index) => {
    const previous = sorted[index - 1];
    const position = Number(lesson.id.split('-')[1]);
    const applied = practice[lesson.id];
    return {
      ...lesson,
      walkthrough: walkthroughs[lesson.id] ?? lesson.steps,
      practiceDetail: applied?.detail,
      exercises: [...lesson.exercises, ...(applied?.exercises ?? [])],
      prerequisites: lesson.prerequisites ?? (previous?.week === lesson.week ? [previous.id] : []),
      difficulty: position < 5 ? 'foundation' : position < 9 ? 'application' : 'consolidation',
    };
  });
  const byId = new Map(ordered.map(lesson => [lesson.id, lesson]));
  const exerciseIndex = new Map();
  for (const lesson of ordered) {
    for (const exercise of lesson.exercises) exerciseIndex.set(exercise.id, { exercise, lesson });
  }
  for (const exercises of Object.values(challengeBank)) {
    for (const exercise of exercises) exerciseIndex.set(exercise.id, { exercise, lesson: byId.get(exercise.lessonId) });
  }
  return {
    ordered, byId, exerciseIndex, challengeBank,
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
