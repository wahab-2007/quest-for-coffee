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
    const lessons = checkpoints.filter(item => /^w\d+-\d+$/.test(item.id));
    const done = lessons.filter(item => ['completed', 'perfect', 'revision'].includes(item.state)).length;
    const state = completed ? 'Complete' : unlocked ? `${done} / ${lessons.length} lessons` : 'Locked';
    const open = openWeeks.has(String(week)) || (advanced && active);
    const label = week ? 'Week ' + week : 'Basics';
    return `<details class="course-week" data-week="${week}" ${active ? 'data-active' : ''} ${open ? 'open' : ''}>
      <summary>
        <span class="route-node week-node" aria-hidden="true"></span>
        <span class="week-number">${label}</span>
        <strong>${escape(topic)}</strong>
        <span class="week-state">${state}</span>
        <span class="week-arrow" aria-hidden="true"></span>
      </summary>
      <ol class="checkpoint-list" aria-label="${label} checkpoints">
        ${checkpoints.map(item => checkpointMarkup(item, item.id === activeId)).join('')}
      </ol>
    </details>`;
  }).join('');
}

function checkpointMarkup({ id, title, number, state, label, resume }, active) {
  const status = resume && state !== 'locked' ? 'In progress' : active ? 'Next up' : label;
  return `<li class="route-checkpoint">
    <button class="checkpoint" type="button" data-checkpoint="${id}" data-state="${state}"
      ${state === 'locked' ? 'disabled' : ''} ${active ? 'aria-current="step"' : ''}>
      <span class="route-node" aria-hidden="true"></span>
      <span class="checkpoint-number" aria-hidden="true">${number}</span>
      <span class="checkpoint-title">${escape(title)}</span>
      <span class="checkpoint-status">${status}</span>
    </button>
  </li>`;
}
