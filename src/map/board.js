import { escape } from '../ui/shell.js';
import { landmarks } from './landmarks.js';
import { mapSize, paintMap } from './illustration.js';

export function mapMarkup() {
  return `
    <section class="campus-board" aria-labelledby="map-title">
      <div class="map-frame">
        <canvas id="campus-art" aria-hidden="true"></canvas>
        ${landmarks.map(site => `
          <button class="map-stop" type="button" data-week="${site.week}"
            style="--map-x:${site.x / mapSize.width * 100}%; --map-y:${site.y / mapSize.height * 100}%"
            aria-label="Week ${site.week}, ${escape(site.name)}" aria-pressed="false">
            <span class="map-pin">${String(site.week).padStart(2, '0')}</span>
            <span class="map-caption">${escape(site.short)}</span>
          </button>`).join('')}
      </div>
      <div class="map-key">
        <span><i class="key-current"></i>Current week</span>
        <span><i class="key-complete"></i>Completed</span>
        <span><i class="key-locked"></i>Locked</span>
      </div>
    </section>
    <aside class="route-panel" id="route-panel" aria-labelledby="district-title"></aside>`;
}

export function updateMap(root, { selectedWeek, activeWeek, finished, unlocked }) {
  for (const marker of root.querySelectorAll('[data-week]')) {
    const week = Number(marker.dataset.week);
    marker.setAttribute('aria-pressed', String(week === selectedWeek));
    marker.dataset.state = finished(week) ? 'complete' : week === activeWeek ? 'current' : unlocked(week) ? 'open' : 'locked';
  }
}

export function mountMap(canvas, getActiveWeek) {
  const ctx = canvas.getContext('2d');
  let paintedWeek;
  let pixelWidth;
  let pixelHeight;

  function render() {
    if (!ctx) return;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    const week = getActiveWeek();
    if (width === pixelWidth && height === pixelHeight && week === paintedWeek) return;
    canvas.width = pixelWidth = width;
    canvas.height = pixelHeight = height;
    paintedWeek = week;
    ctx.setTransform(width / mapSize.width, 0, 0, height / mapSize.height, 0, 0);
    paintMap(ctx, week);
  }

  new ResizeObserver(render).observe(canvas);
  window.addEventListener('resize', render);
  render();
  return render;
}
