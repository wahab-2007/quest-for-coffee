export const bean = '<i class="bean" aria-hidden="true"></i>';
export const pixel = '<i class="pixel" aria-hidden="true"></i>';
export const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

export const weeks = [
  ['JMS Learning Hub', 'Java foundations', 'The Infinite Loop'],
  ['Boyd Orr Building', 'Objects and state', 'The NullPointer Ghost'],
  ['University Library', 'Inheritance and dispatch', 'The Inheritance Hydra'],
  ['The Quadrangles', 'Abstraction and debugging', 'The Recursive Echo'],
  ['Fraser Building', 'Packages and interfaces', 'The Contract Keeper'],
  ['Queen Margaret Union', 'Collections, exceptions and I/O', 'The Exception Goblin'],
  ['Glasgow University Union', 'Swing and events', 'The Event Queue'],
  ['The Cloisters', 'Threads and concurrency', 'The Deadlock Twins'],
  ['Gilbert Scott Building', 'Generics and lambdas', 'The Generic Guardian'],
];

export const npcs = {
  mocha: ['Professor Mocha', 'A coffee machine and a Java program both need a little structure. Start at the amber checkpoint on the path.', 'map', 'Open the adventure map'],
  debugger: ['The Debugger', 'A bug report starts with a repeatable example. The revision desk keeps track of the cases that caught you out.', 'revision', 'Visit the revision desk'],
  barista: ['The Barista', 'Everything here costs beans. Your lifetime experience stays with you after you spend them.', 'shop', 'Browse the shop'],
  librarian: ['The Librarian', 'Look up a concept or return to a question you found difficult. A small example is often enough.', 'library', 'Browse the Java library'],
  student: ['The Sleep-Deprived Student', 'I tried extending the queue. The coffee still took four minutes.', 'focus', 'Start a focus session'],
  compiler: ['The Compiler', 'Bounds, wildcards and lambdas. When you are ready, bring the whole course together here.', 'exam', 'Open examinations'],
};

export function shell() {
  return `
    <main class="game" id="game" data-view="title">
      <canvas id="campus" tabindex="0" aria-label="Pixel-art campus. Use arrow keys or WASD to move and E to interact."></canvas>
      <section class="title-overlay" id="title">
        <header class="title-top"><span class="title-emblem">${bean}</span><span>GILMOREHILL STUDY CLUB</span></header>
        <div class="title-content">
          <p class="map-kicker"><span></span> UNIVERSITY OF GLASGOW</p>
          <h1>Quest for<br><em>Coffee</em><i>.</i></h1>
          <p class="title-copy">Explore campus, collect coffee beans, and learn Java one checkpoint at a time.</p>
          <div class="title-actions">
            <button class="button primary" data-action="continue" hidden>Continue adventure <span aria-hidden="true">→</span></button>
            <button class="button primary" data-action="new">New adventure <span aria-hidden="true">→</span></button>
            <div class="title-links">
              <button class="button subtle" data-action="settings">Settings</button>
              <button class="button subtle" data-action="credits">Credits</button>
            </div>
          </div>
        </div>
        <footer class="title-footer"><span>COMPSCI 2001</span><span>IOOP2 · WEEKS 01–09</span></footer>
      </section>
      <section id="hud" class="hud" aria-label="Game controls" hidden>
        <header class="hud-top">
          <button class="wordmark" data-action="pause" aria-label="Pause menu">${bean}<span>QUEST FOR COFFEE</span></button>
          <div id="hud-stats" class="hud-stats"></div>
          <nav aria-label="Game views" class="hud-actions">
            <button class="button compact" data-action="map">Map</button>
            <button class="button compact" data-action="revision">Revision</button>
            <button class="button compact" data-action="pause" aria-label="Pause menu">II</button>
          </nav>
        </header>
        <aside class="area-card" id="area-card"></aside>
        <div class="world-controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</span><span><kbd>E</kbd> Interact</span><span><kbd>M</kbd> Map</span></div>
        <button class="button interact" data-action="interact">Interact <kbd>E</kbd></button>
        <div class="dpad" aria-label="Touch movement">
          <button data-dir="0,-1" aria-label="Move up">▲</button>
          <button data-dir="-1,0" aria-label="Move left">◀︎</button>
          <button data-dir="0,1" aria-label="Move down">▼</button>
          <button data-dir="1,0" aria-label="Move right">▶︎</button>
        </div>
      </section>
      <dialog id="panel" aria-labelledby="panel-title">
        <header class="panel-bar">
          <div><p id="panel-label" class="eyebrow"></p><h2 id="panel-title" tabindex="-1"></h2></div>
          <button class="button compact close" data-action="close" aria-label="Close">×</button>
        </header>
        <div id="panel-content" class="panel-content"></div>
      </dialog>
      <div id="toast" class="toast" aria-live="polite" role="status"></div>
    </main>`;
}

export function displayNumber(value) {
  return Number(value || 0).toLocaleString('en-GB');
}

export function downloadJson(json, filename) {
  const url = URL.createObjectURL(new Blob([typeof json === 'string' ? json : JSON.stringify(json, null, 2)], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
