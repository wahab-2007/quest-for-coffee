/** Static checking for the deliberately curated answers in the curriculum. */
export const supportedTypes = Object.freeze([
  'single', 'multi', 'blank', 'order', 'output', 'bug', 'fix',
  'match', 'diagram', 'trace', 'truefalse', 'scenario', 'construct', 'mixed',
]);

// Keep literals whole and use longest operator first. Separating token boundaries
// means, for example, that "count + +offset" differs from "count++offset".
const javaToken = /\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|"""(?:\\[\s\S]|(?!"{3})[\s\S])*"""|"(?:\\[^\r\n]|[^"\\\r\n])*"|'(?:\\[^\r\n]|[^'\\\r\n])*'|non-sealed(?![$_\p{ID_Continue}])|(?:0[xX][\da-fA-F_]+(?:\.[\da-fA-F_]*)?(?:[pP][+-]?[\d_]+[fFdD]?)?[lL]?|0[bB][01_]+[lL]?|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?[\d_]+)?[fFdDlL]?)|[$_\p{ID_Start}][$\u200c\u200d\p{ID_Continue}]*|>>>=|<<=|>>=|>>>|>>|<<|\.\.\.|::|->|\+\+|--|&&|\|\||[!<>=+*/%&|^\-]=|[ \t\r\n\f]+|[^]/gu;

export function tokenizeJava(source) {
  return typeof source === 'string' ? source.match(javaToken) ?? [] : [];
}

function sameSequence(left, right) {
  return Array.isArray(left) && Array.isArray(right) &&
    left.length === right.length && Array.from(left).every((value, index) => value === right[index]);
}

function sameCode(left, right, { ignoreComments = false } = {}) {
  if (typeof left !== 'string' || typeof right !== 'string') return false;
  // Unicode escapes are processed before Java tokenization and can introduce
  // line breaks, comments or quotes. Require an explicit accepted spelling.
  if (/\\u+[\da-fA-F]{4}/u.test(left + right)) return left.trim() === right.trim();
  const significant = value => tokenizeJava(value).filter(token => {
    if (/^[ \t\r\n\f]/.test(token)) return false;
    return !ignoreComments || (!token.startsWith('//') && !token.startsWith('/*'));
  });
  return sameSequence(significant(left), significant(right));
}

function normaliseOutput(value) {
  // A trailing newline is normally supplied by println and often omitted in
  // text fields. Keep spaces and any additional blank lines meaningful.
  return value.replace(/\r\n?/g, '\n').replace(/\n$/, '');
}

function matches(type, provided, expected) {
  switch (type) {
    case 'multi':
      return Array.isArray(provided) && Array.isArray(expected) &&
        provided.length === expected.length && new Set(provided).size === provided.length &&
        expected.every(value => provided.includes(value));
    case 'blank': {
      const values = Array.isArray(provided) ? provided : [provided];
      const blanks = Array.isArray(expected) ? expected : [expected];
      return values.length === blanks.length && values.every((value, index) => sameCode(value, blanks[index]));
    }
    case 'order':
    case 'construct':
    case 'match':
      return sameSequence(provided, expected);
    case 'output':
      return typeof provided === 'string' && typeof expected === 'string' &&
        normaliseOutput(provided) === normaliseOutput(expected);
    case 'fix':
      return sameCode(provided, expected, { ignoreComments: true });
    default:
      return provided === expected;
  }
}

export function diagnoseAnswer(exercise, answer) {
  if (exercise.type === 'output' && typeof answer === 'string') {
    const lines = text => {
      const normalised = normaliseOutput(text);
      return normalised ? normalised.split('\n') : [];
    };
    const provided = lines(answer);
    const expected = lines(exercise.answer);
    if (provided.length === 0 && expected.length) {
      return 'The program prints something. Find the first print statement that actually runs.';
    }
    if (provided.length !== expected.length) {
      return 'Check how many lines are printed. Trace each executed println and keep any intentional blank lines.';
    }
    const index = provided.findIndex((line, i) => line !== expected[i]);
    return index < 0 ? '' : `Line ${index + 1} is the first mismatch. Trace the values printed on that line, including spaces and capital letters.`;
  }
  if (exercise.type === 'multi' && Array.isArray(answer)) {
    const keys = [exercise.answer, ...(exercise.equivalent ?? [])];
    if (keys.some(key => answer.every(option => key.includes(option)))) {
      return 'Your selected options fit so far. Check the remaining options for another valid choice.';
    }
    return 'At least one selected option does not fit. Check each option independently.';
  }
  if (exercise.type === 'match') return 'At least one pair does not match. Check the role or behaviour of each item.';
  if (exercise.type === 'order') return 'Check which lines depend on earlier declarations or values before choosing their order.';
  return '';
}

export function gradeExercise(exercise, answer) {
  const candidates = [exercise.answer, ...(exercise.equivalent ?? [])];
  const correct = supportedTypes.includes(exercise.type) && answer !== undefined && answer !== null &&
    candidates.some(candidate => matches(exercise.type, answer, candidate));
  return { correct, explanation: exercise.explanation ?? '' };
}
