import { escape } from '../ui/shell.js';
import { landmarks } from './landmarks.js';
import { paintTrail, trailSize, trailStops } from './trail-art.js';

export function mapMarkup() {
  return `
    <div class="week-switcher" role="group" aria-label="Course weeks">
      ${landmarks.map(({ week, topic }) => `
        <button class="map-week" type="button" data-week="${week}"
          aria-label="Week ${week}, ${escape(topic)}" aria-pressed="false">${String(week).padStart(2, '0')}</button>`).join('')}
    </div>
    <div class="trail-layout">
      <section class="campus-board" aria-labelledby="district-title">
        <header class="trail-banner">
          <span id="trail-week" class="trail-week" aria-hidden="true"></span>
          <div class="trail-topic"><h2 id="district-title"></h2><span id="trail-place"></span></div>
          <span id="trail-count" class="trail-count"></span>
        </header>
        <div class="map-frame">
          <canvas id="trail-art" width="${trailSize.width}" height="${trailSize.height}" aria-hidden="true"></canvas>
          <div id="trail-gates" role="group" aria-label="Trail checkpoints"></div>
        </div>
        <div class="map-key">
          <span><i class="key-next"></i>Next up</span>
          <span><i class="key-complete"></i>Completed</span>
          <span><i class="key-locked"></i>Locked</span>
        </div>
      </section>
      <aside class="route-panel" id="route-panel" aria-labelledby="checklist-title"></aside>
    </div>`;
}

function gateMarkup(gate, index) {
  const [x, y] = trailStops[index];
  const state = gate.active ? 'current' : gate.complete ? 'complete' : gate.locked ? 'locked' : 'open';
  return `
    <button class="map-stop" type="button" data-checkpoint="${gate.id}" data-state="${state}"
      data-kind="${gate.id.startsWith('w') ? 'lesson' : 'assessment'}"
      style="--map-x:${x / trailSize.width * 100}%; --map-y:${y / trailSize.height * 100}%"
      aria-label="${escape(gate.name)} · ${escape(gate.status)}" title="${escape(gate.name)}"
      ${gate.active ? 'aria-current="step"' : ''} ${gate.locked ? 'disabled' : ''}>
      <span class="map-pin" aria-hidden="true">${gate.number}</span>
      ${gate.active ? `<span class="map-caption" aria-hidden="true">${gate.id === 'w1-01' ? 'Start here' : 'Next up'}</span>` : ''}
    </button>`;
}

export function updateMap(root, { selectedWeek, activeWeek, finished, unlocked, checkpoints, count, total }) {
  for (const marker of root.querySelectorAll('[data-week]')) {
    const week = Number(marker.dataset.week);
    marker.setAttribute('aria-pressed', String(week === selectedWeek));
    marker.dataset.state = finished(week) ? 'complete' : week === activeWeek ? 'current' : unlocked(week) ? 'open' : 'locked';
  }
  const site = landmarks[selectedWeek - 1];
  root.querySelector('#trail-week').textContent = String(site.week).padStart(2, '0');
  root.querySelector('#district-title').textContent = site.topic;
  root.querySelector('#trail-place').textContent = site.name;
  root.querySelector('#trail-count').textContent = `${count} / ${total} lessons`;
  root.querySelector('#trail-gates').innerHTML = checkpoints.map(gateMarkup).join('');
  const canvas = root.querySelector('#trail-art');
  if (canvas.dataset.week !== String(selectedWeek)) {
    const ctx = canvas.getContext('2d');
    if (ctx) paintTrail(ctx, selectedWeek);
    canvas.dataset.week = String(selectedWeek);
  }
}
