export const landmarks = [
  { id: 'jms', name: 'James McCune Smith Learning Hub', topic: 'Java foundations' },
  { id: 'boyd-orr', name: 'Boyd Orr Building', topic: 'Objects and state' },
  { id: 'library', name: 'University Library', topic: 'Inheritance and dispatch' },
  { id: 'quadrangles', name: 'The Quadrangles', topic: 'Abstraction and debugging' },
  { id: 'fraser', name: 'Fraser Building', topic: 'Packages and interfaces' },
  { id: 'qmu', name: 'Queen Margaret Union', topic: 'Collections, exceptions and I/O' },
  { id: 'guu', name: 'Glasgow University Union', topic: 'Swing and events' },
  { id: 'cloisters', name: 'The Cloisters', topic: 'Threads and concurrency' },
  { id: 'gilbert-scott', name: 'Gilbert Scott Building', topic: 'Generics and lambdas' },
].map((landmark, index) => ({ ...landmark, week: index + 1 }));

export function checkpointWeek(id) {
  const match = /^(?:w([1-9])-\d+|boss-([1-9]))$/.exec(id ?? '');
  return id === 'final' ? 9 : Number(match?.[1] ?? match?.[2]) || 1;
}
