export const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

export function shell(boardMarkup) {
  return `
    <main class="game" id="game">
      <canvas id="space-drift" aria-hidden="true"></canvas>
      <a class="skip-link" href="#map-title">Skip to course</a>
      <header class="app-header">
        <a class="wordmark" href="#"><span class="orbit-mark" aria-hidden="true"></span>Astro Java</a>
        <nav aria-label="Study tools">
          <button class="nav-link" data-action="revision">Revision</button>
          <button class="nav-link" data-action="library">Reference</button>
          <button class="nav-link" data-action="glossary">Glossary</button>
          <button class="nav-link" data-action="exam">Exams</button>
          <button class="nav-link" data-action="settings">Settings</button>
        </nav>
      </header>
      <div class="app-content">
        <div class="page-intro">
          <canvas id="space-drift-mobile" aria-hidden="true"></canvas>
          <div><p class="eyebrow">COMPSCI 2001 · IOOP2</p><h1 id="map-title" tabindex="-1">Java study route</h1></div>
          <div class="course-overview">
            <p id="course-progress" class="muted"></p>
            <progress id="course-meter" value="0" aria-label="Lessons completed"></progress>
          </div>
          <div class="course-actions">
            <button class="button primary" id="continuous-course" data-action="continuous-course">Start continuous course</button>
            <button class="button" id="next-checkpoint" data-action="next-checkpoint">
              <span id="next-checkpoint-label">Next checkpoint</span> <span aria-hidden="true">↓</span>
            </button>
            <button class="button" id="beginner-checkpoint" data-action="beginner-checkpoint">Start from zero</button>
            <p id="resume-position" class="muted" hidden></p>
          </div>
        </div>
        ${boardMarkup}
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

export function downloadJson(json, filename) {
  const url = URL.createObjectURL(new Blob([typeof json === 'string' ? json : JSON.stringify(json, null, 2)], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
