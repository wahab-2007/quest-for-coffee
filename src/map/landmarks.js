export const landmarks = [
  { id: 'jms', name: 'James McCune Smith Learning Hub', short: 'JMS Learning Hub', topic: 'Java foundations', x: 218, y: 181, note: 'Four bands of terracotta fins wrap the glazed entrance between pale end towers.' },
  { id: 'boyd-orr', name: 'Boyd Orr Building', short: 'Boyd Orr', topic: 'Objects and state', x: 496, y: 163, note: 'A modernist concrete teaching tower with long horizontal window bands.' },
  { id: 'library', name: 'University Library', short: 'University Library', topic: 'Inheritance and dispatch', x: 777, y: 166, note: 'A tall, ribbed library block with stacked floors and a low entrance.' },
  { id: 'quadrangles', name: 'The Quadrangles', short: 'The Quadrangles', topic: 'Abstraction and debugging', x: 798, y: 364, note: 'Open courts framed by sandstone wings of the Gilbert Scott Building.' },
  { id: 'fraser', name: 'Fraser Building', short: 'Fraser Building', topic: 'Packages and interfaces', x: 503, y: 352, note: 'A contemporary student services building with a glazed ground floor.' },
  { id: 'qmu', name: 'Queen Margaret Union', short: 'Queen Margaret Union', topic: 'Collections, exceptions and I/O', x: 204, y: 366, note: 'A low modern union building with broad masonry and a recessed entrance.' },
  { id: 'guu', name: 'Glasgow University Union', short: 'Glasgow University Union', topic: 'Swing and events', x: 222, y: 589, note: 'A historic stone union with a corner turret and a prominent pitched roof.' },
  { id: 'cloisters', name: 'The Cloisters', short: 'The Cloisters', topic: 'Threads and concurrency', x: 523, y: 568, note: 'Repeated columns and ribbed stone vaults connect the two quadrangles.' },
  { id: 'gilbert-scott', name: 'Gilbert Scott Building', short: 'Gilbert Scott', topic: 'Generics and lambdas', x: 802, y: 571, note: 'The Gothic Revival main building is distinguished by its high tower and spire.' },
].map((landmark, index) => ({ ...landmark, week: index + 1 }));

export function checkpointWeek(id) {
  const match = /^(?:w([1-9])-\d+|boss-([1-9]))$/.exec(id ?? '');
  return id === 'final' ? 9 : Number(match?.[1] ?? match?.[2]) || 1;
}
