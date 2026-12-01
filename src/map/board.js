import { escape } from '../ui/shell.js';

export function mapMarkup() {
  return '<section id="course-route" class="course-route" aria-label="Course route"></section>';
}

export function updateMap(board, sections, activeId) {
  const openWeeks = new Set([...board.querySelectorAll('details[open]')].map(section => section.dataset.week));
  const advanced = board.dataset.active !== (activeId ?? '');
  board.dataset.active = activeId ?? '';
  board.innerHTML = sections.map(({ week, topic, checkpoints, unlocked, completed }) => {
    const active = checkpoints.some(item => item.id === activeId);
    const state = completed ? 'Complete' : unlocked ? '' : 'Locked';
    const open = openWeeks.has(String(week)) || (advanced && active);
    return `<details class="course-week" data-week="${week}" ${open ? 'open' : ''}>
      <summary>
        <span class="route-node week-node" aria-hidden="true"></span>
        <span class="week-number">Week ${week}</span>
        <strong>${escape(topic)}</strong>
        <span class="week-state">${state}</span>
        <span class="week-arrow" aria-hidden="true"></span>
      </summary>
      <ol class="checkpoint-list" aria-label="Week ${week} checkpoints">
        ${checkpoints.map(item => checkpointMarkup(item, item.id === activeId)).join('')}
      </ol>
    </details>`;
  }).join('');
}

function checkpointMarkup({ id, title, number, state, label }, active) {
  return `<li class="route-checkpoint">
    <button class="checkpoint" type="button" data-checkpoint="${id}" data-state="${state}"
      ${state === 'locked' ? 'disabled' : ''} ${active ? 'aria-current="step"' : ''}>
      <span class="route-node" aria-hidden="true"></span>
      <span class="checkpoint-number" aria-hidden="true">${number}</span>
      <span class="checkpoint-title">${escape(title)}</span>
      <span class="checkpoint-status">${active ? 'Next up' : label}</span>
    </button>
  </li>`;
}
