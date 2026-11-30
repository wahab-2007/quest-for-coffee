import { tokenizeJava } from './grading.js';

const keywords = new Set((
  'abstract assert break byte case catch char class const continue default do double else enum extends final ' +
  'finally float for goto if implements import instanceof int interface long native new non-sealed package ' +
  'permits private protected public record return sealed short static strictfp super switch synchronized this ' +
  'throw throws transient try var void volatile while yield Boolean boolean'
).split(' '));

function colour(token, trailing) {
  if (token.startsWith('//') || token.startsWith('/*')) return 'comment';
  if (token.startsWith('"') || token.startsWith("'")) return 'literal';
  if (/^(?:\d|\.\d)/.test(token)) return 'number';
  if (['true', 'false', 'null'].includes(token)) return 'constant';
  if (keywords.has(token)) return 'keyword';
  if (/^[A-Z][$\w]*$/.test(token)) return 'type';
  if (/^[$_\p{ID_Start}]/u.test(token) && trailing.startsWith('(')) return 'method';
  return '';
}

export function appendJava(node, source) {
  const tokens = tokenizeJava(source);
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    let trailing = index + 1;
    while (trailing < tokens.length && /^\s+$/.test(tokens[trailing])) trailing++;
    const tint = colour(token, tokens[trailing] ?? '');
    if (tint) {
      const span = document.createElement('span');
      span.className = `q-token-${tint}`;
      span.textContent = token;
      node.append(span);
    } else {
      node.append(token);
    }
  }
  return node;
}

function lineNumbers(value) {
  return value.split('\n').map((_, index) => index + 1).join('\n');
}

export function createCodeBlock(source, { numbers = true } = {}) {
  const box = document.createElement('div');
  box.className = 'q-code';
  if (numbers) {
    const gutter = document.createElement('pre');
    gutter.className = 'q-gutter';
    gutter.setAttribute('aria-hidden', 'true');
    gutter.textContent = lineNumbers(source);
    box.append(gutter);
  }
  const block = document.createElement('pre');
  block.tabIndex = 0;
  const syntax = document.createElement('code');
  appendJava(syntax, source);
  block.append(syntax);
  box.append(block);
  return box;
}

export function createCodeEditor({ value, onInput, label = 'Edit Java code' }) {
  const widget = document.createElement('div');
  widget.className = 'q-editor';
  const box = document.createElement('div');
  box.className = 'q-code';
  const gutter = document.createElement('pre');
  gutter.className = 'q-gutter';
  gutter.setAttribute('aria-hidden', 'true');
  const surface = document.createElement('div');
  surface.className = 'q-editor-surface';
  const preview = document.createElement('pre');
  preview.setAttribute('aria-hidden', 'true');
  const textarea = document.createElement('textarea');
  textarea.setAttribute('aria-label', label);
  textarea.wrap = 'off';
  textarea.autocomplete = 'off';
  textarea.autocapitalize = 'off';
  textarea.spellcheck = false;
  textarea.value = value;
  textarea.rows = Math.min(16, Math.max(5, value.split('\n').length + 1));

  function syncScroll() {
    gutter.scrollTop = textarea.scrollTop;
    preview.scrollTop = textarea.scrollTop;
    preview.scrollLeft = textarea.scrollLeft;
  }

  function render() {
    gutter.textContent = lineNumbers(textarea.value) + '\n';
    preview.replaceChildren();
    appendJava(preview, textarea.value + '\n');
    syncScroll();
  }

  textarea.addEventListener('scroll', syncScroll, { passive: true });
  textarea.addEventListener('input', () => {
    render();
    onInput(textarea.value);
  });
  // Use native insertion where available so the editor's undo remains intact.
  function insert(text) {
    textarea.focus();
    if (!document.execCommand?.('insertText', false, text)) {
      textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, 'end');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  textarea.addEventListener('keydown', event => {
    if (event.isComposing || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === ']' && event.altKey) {
      event.preventDefault();
      insert('    ');
    } else if (event.key === 'Enter' && !event.altKey && textarea.selectionStart === textarea.selectionEnd) {
      const beforeCaret = textarea.value.slice(0, textarea.selectionStart).split('\n').at(-1);
      const indent = beforeCaret.match(/^[ \t]*/)?.[0] ?? '';
      if (indent || beforeCaret.trimEnd().endsWith('{')) {
        event.preventDefault();
        insert('\n' + indent + (beforeCaret.trimEnd().endsWith('{') ? '    ' : ''));
      }
    }
  });

  surface.append(preview, textarea);
  box.append(gutter, surface);
  const tools = document.createElement('div');
  tools.className = 'q-editor-tools';
  const note = document.createElement('span');
  note.textContent = 'Curated answer check · code stays on this device';
  const indent = document.createElement('button');
  indent.type = 'button';
  indent.className = 'q-minor';
  indent.textContent = 'Indent';
  indent.setAttribute('aria-keyshortcuts', 'Alt+]');
  indent.addEventListener('click', () => insert('    '));
  tools.append(note, indent);
  widget.append(box, tools);
  render();
  return widget;
}
