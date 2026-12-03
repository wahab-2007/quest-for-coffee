import { escape } from '../ui/shell.js';
import { tokenizeJava } from './grading.js';

const identifier = String.raw`[$_\p{ID_Start}][$\p{ID_Continue}]*`;
const identifierToken = new RegExp(`^${identifier}$`, 'u');
const primitive = 'boolean|byte|char|double|float|int|long|short|void|var';
const modifier = 'abstract|final|private|protected|public|static|synchronized|volatile';
const type = String.raw`(?:${primitive}|[A-Z][$\w]*)(?:\[\])*`;
const declarationType = String.raw`(?:${primitive}|String|Object|[A-Z][$\w]*[A-Z][$\w]*)(?:\[\])*`;
const qualified = String.raw`${identifier}(?:\.${identifier})*`;
const access = String.raw`${qualified}(?:\[(?:${identifier}|\d+)?\])*`;
const call = String.raw`(?:new +)?${access}\((?:[^()\n]|\([^()\n]*\)){0,80}\)`;
const quote = String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])'`;
const operand = String.raw`(?!(?:and|as|for|from|if|or|else|the|while|to|with)(?![$\p{ID_Continue}]))${access}`;
const value = String.raw`(?:${quote}|-?\d+(?:\.\d+)?[a-zA-Z]?|${call}|${operand})`;
const operator = String.raw`(?:==|!=|<=|>=|&&|\|\||[+*/%\-]=|=| +[<>+*/%\-] +)`;
const snippet = [
  String.raw`${qualified}<(?:[$\w?,.\[\] ]|<[$\w?,.\[\] ]+>){1,50}>`,
  String.raw`<\/?[a-z][a-z\d-]*>`,
  String.raw`(?:(?:${modifier}) +)*(?:${declarationType} +)?${operand} *${operator} *${value}(?: *${operator} *${value})*;?`,
  String.raw`(?:(?:${modifier}) +)*${declarationType} +${identifier};`,
  String.raw`(?:(?:(?:${modifier}) +)+${type} +)?${call};?`,
  String.raw`\((?:${primitive})\)`,
  String.raw`@${identifier}|${identifier}(?:\.${identifier})+(?:\[\])?|${identifier}\[(?:${identifier}|\d+)?\]|${identifier}(?:\+\+|--)`,
  String.raw`if +/ +else(?: +if)?|&&|\|\||==|!=|<=|>=|::|->|=(?=\s|[.,;]|$)|!(?=\s|[.,;]|$)`,
  quote,
].join('|');

const parts = new RegExp(
  '\x60(?<explicit>[^\x60\n]+)\x60|(?<![$\\p{ID_Continue}])(?:(?<snippet>' + snippet +
  ')|(?<word>' + identifier + '))(?![$\\p{ID_Continue}])', 'gu',
);

// Keep keywords that double as everyday words plain unless the prose names them as code.
const explicitKeywords = new Set((
  primitive + '|abstract|assert|enum|extends|implements|instanceof|native|permits|private|protected|public|record|sealed|static|strictfp|super|synchronized|throws|transient|volatile|null|true|false'
).split('|'));
const ambiguousKeywords = new Set(
  'break case catch class continue default do else final finally for if import interface new package return switch this throw try while'.split(' '),
);
const commonTypes = new Set(
  'Boolean Byte Character Class Double Error Exception Float Integer Iterable Iterator List Long Map Object Optional Path Queue Runnable Set Short String Thread Throwable'.split(' '),
);
const proseWords = new Set(
  'a an and any are as at be by can each end for from go has have in is it main may now of on one or out see so set than the them then there they to use was when where which will with you'.split(' '),
);

export function javaProseRenderer(...sources) {
  const names = new Set(sources.flatMap(tokenizeJava).filter(token => identifierToken.test(token)));
  return value => {
    const text = String(value ?? '');
    let output = '';
    let cursor = 0;
    for (const { 0: match, index, groups: { explicit, snippet, word } } of text.matchAll(parts)) {
      output += escape(text.slice(cursor, index));
      const code = explicit ?? snippet ?? (isReference(word, text, index, names) ? word : undefined);
      output += code === undefined ? escape(match) : `<code class="java-inline">${escape(code)}</code>`;
      cursor = index + match.length;
    }
    return output + escape(text.slice(cursor));
  };
}

function isReference(word, text, index, names) {
  const before = text.slice(0, index);
  const after = text.slice(index + word.length);
  if (word === 'double' && /^\s+quotes?\b/.test(after)) return false;
  if (ambiguousKeywords.has(word)) {
    if (word === 'final' && /^\s+(?:class|method|instance|field|reference|variable)\b/.test(after)) return true;
    return /\b(?:the|a|an|Java|keyword|use)\s+$/i.test(before) &&
      (/^\s+(?:block|branch|clause|keyword|label|loop|statement)\b/.test(after) ||
        (/^(?:break|continue|return|throw|this)$/.test(word) && /^[.,;]/.test(after)));
  }
  if (explicitKeywords.has(word) || commonTypes.has(word) || /[a-z0-9][A-Z]|_[A-Z]|^[$_]|^[ijk]$/.test(word)) return true;
  if (/\b(?:named|called)\s+$/i.test(before)) return !proseWords.has(word);
  return names.has(word) && !proseWords.has(word);
}
