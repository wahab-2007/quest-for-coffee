import { glossary } from '../curriculum/glossary.js';
import { escape } from './shell.js';

const byId = new Map(glossary.map(entry => [entry.id, entry]));
const byTerm = new Map(glossary.flatMap(entry =>
  [entry.term, ...entry.aliases].map(term => [term.toLowerCase(), entry])));
const codeOnly = new Set(['else', 'final', 'if', 'main', 'new', 'this']);
const typeNames = new Set(['map', 'path', 'set']);
const terms = [...byTerm.keys()].sort((a, b) => b.length - a.length)
  .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const pattern = new RegExp(`(?<![\\p{L}\\p{N}_$])(?:${terms})(?![\\p{L}\\p{N}_$])`, 'giu');

export function glossaryMarkup() {
  return `
    <p class="muted">Look up a term here, or open a dotted term as you read a lesson.</p>
    <label class="field" for="glossary-query"><span>Find a Java term</span>
      <input id="glossary-query" type="search" placeholder="Try variable, loop, or JVM">
    </label>
    <p id="glossary-count" class="muted" aria-live="polite"></p>
    <dl id="glossary-results" class="definition-list rows"></dl>`;
}

export function bindGlossary(content) {
  const query = content.querySelector('#glossary-query');
  const results = content.querySelector('#glossary-results');
  const count = content.querySelector('#glossary-count');
  const entries = glossary.toSorted((a, b) => a.term.localeCompare(b.term));
  const draw = () => {
    const words = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = entries.filter(({ term, meaning, aliases }) => {
      const text = [term, ...aliases, meaning].join(' ').toLowerCase();
      return words.every(word => text.includes(word));
    });
    count.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? 'term' : 'terms'}` : 'No matching terms.';
    results.innerHTML = matches.map(entry => `<div class="tile">
      <dt>${escape(entry.term)}</dt><dd>${escape(entry.meaning)}</dd>
    </div>`).join('');
  };
  query.addEventListener('input', draw);
  draw();
}

export function markGlossaryTerms(root) {
  if (!root) return;
  const seen = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const host = node.parentElement;
    if (host.closest('pre, button, label, summary, .lesson-source, .q-diagram, .q-variables')) continue;
    const code = host.closest('code');
    const text = node.textContent;
    let end = 0;
    const fragment = document.createDocumentFragment();
    for (const match of text.matchAll(pattern)) {
      const token = match[0];
      const key = token.toLowerCase();
      const entry = byTerm.get(key);
      if (!entry || seen.has(entry.id)) continue;
      if (!code && (codeOnly.has(key) || (typeNames.has(key) && token !== entry.term))) continue;
      fragment.append(text.slice(end, match.index));
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'glossary-term';
      button.dataset.term = entry.id;
      button.setAttribute('aria-expanded', 'false');
      button.textContent = token;
      fragment.append(button);
      seen.add(entry.id);
      end = match.index + token.length;
    }
    if (end) {
      fragment.append(text.slice(end));
      node.replaceWith(fragment);
    }
  }
}

export function mountGlossaryTooltip(dialog) {
  const tooltip = document.createElement('div');
  tooltip.id = 'term-definition';
  tooltip.className = 'glossary-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  const label = document.createElement('strong');
  const meaning = document.createElement('p');
  tooltip.append(label, meaning);
  dialog.append(tooltip);

  let trigger;
  let pinned = false;
  let timer;

  function hide() {
    clearTimeout(timer);
    trigger?.removeAttribute('aria-describedby');
    trigger?.setAttribute('aria-expanded', 'false');
    trigger = undefined;
    pinned = false;
    tooltip.hidden = true;
  }

  function show(button) {
    clearTimeout(timer);
    if (button === trigger) return;
    const entry = byId.get(button.dataset.term);
    if (!entry) return;
    hide();
    trigger = button;
    trigger.setAttribute('aria-describedby', tooltip.id);
    trigger.setAttribute('aria-expanded', 'true');
    label.textContent = entry.term;
    meaning.textContent = entry.meaning;
    tooltip.hidden = false;
    const anchor = trigger.getBoundingClientRect();
    const panelBounds = dialog.getBoundingClientRect();
    const bounds = tooltip.getBoundingClientRect();
    const margin = 8;
    const right = Math.min(innerWidth, panelBounds.right) - bounds.width - margin;
    const bottom = Math.min(innerHeight, panelBounds.bottom);
    const top = anchor.bottom + bounds.height + margin < bottom ?
      anchor.bottom + margin : Math.max(panelBounds.top + margin, anchor.top - bounds.height - margin);
    tooltip.style.left = Math.max(panelBounds.left + margin, Math.min(anchor.left, right)) + 'px';
    tooltip.style.top = top + 'px';
  }

  function delayHide() {
    if (pinned || !trigger) return;
    clearTimeout(timer);
    timer = setTimeout(hide, 160);
  }

  const termButton = event => event.target.closest('.glossary-term');
  dialog.addEventListener('pointerover', event => {
    if (tooltip.contains(event.target)) clearTimeout(timer);
    if (event.pointerType === 'touch' || pinned) return;
    const button = termButton(event);
    if (button) show(button);
  });
  dialog.addEventListener('pointerout', event => {
    if (trigger?.contains(event.relatedTarget) || tooltip.contains(event.relatedTarget)) return;
    if (termButton(event) || tooltip.contains(event.target)) delayHide();
  });
  dialog.addEventListener('focusin', event => {
    const button = termButton(event);
    if (button) show(button);
    else hide();
  });
  dialog.addEventListener('focusout', event => {
    if (termButton(event)) delayHide();
  });
  dialog.addEventListener('click', event => {
    const button = termButton(event);
    if (!button) {
      if (!tooltip.contains(event.target)) hide();
      return;
    }
    if (pinned && button === trigger) hide();
    else {
      show(button);
      pinned = true;
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape' && trigger) {
      event.preventDefault();
      hide();
    }
  });
  dialog.addEventListener('scroll', hide, true);
  window.addEventListener('resize', hide);
  return hide;
}
