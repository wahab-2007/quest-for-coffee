export const bean = '<i class="bean" aria-hidden="true"></i>';
export const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

export function shell(boardMarkup) {
  return `
    <main class="game" id="game">
      <header class="app-header">
        <a class="wordmark" href="#campus">${bean}<span>Quest for Coffee</span></a>
        <nav aria-label="Study tools">
          <button class="nav-link" data-action="revision">Revision</button>
          <button class="nav-link" data-action="library">Java library</button>
          <button class="nav-link" data-action="progress">Progress</button>
          <button class="nav-link" data-action="settings">Settings</button>
        </nav>
        <div id="hud-stats" class="hud-stats" aria-label="Course progress"></div>
      </header>
      <div class="app-content">
        <div class="page-intro">
          <div><p class="eyebrow">COMPSCI 2001 · IOOP2</p><h1 id="map-title" tabindex="-1">Gilmorehill study trail</h1>
          <p class="intro">Choose a campus stop to see its lessons and weekly assessment.</p></div>
          <button class="button primary" id="next-checkpoint" data-action="next-checkpoint">Continue course <span aria-hidden="true">→</span></button>
        </div>
        <div class="campus-layout">${boardMarkup}</div>
      </div>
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
