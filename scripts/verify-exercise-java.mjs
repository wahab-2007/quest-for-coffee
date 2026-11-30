import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { tokenizeJava } from '../src/exercises/grading.js';
import { readCurriculum } from './read-curriculum.mjs';

const run = promisify(execFile);
const { ordered, challengeBank, byId } = await readCurriculum();
const questions = ordered.flatMap(lesson => lesson.exercises
  .filter(exercise => exercise.type === 'output')
  .map(exercise => ({ lesson, exercise })));
for (const exercises of Object.values(challengeBank)) {
  for (const exercise of exercises) {
    if (exercise.type === 'output') questions.push({ lesson: byId.get(exercise.lessonId), exercise });
  }
}
const jdk = process.env.JAVA_HOME;
const tool = name => jdk ? join(jdk, 'bin', name) : name;
const mainSignature = /\bpublic\s+static\s+void\s+main\s*\([^)]*\)\s*(?:throws\s+[\w.,\s]+)?\s*\{/m;
const parameters = { encoding: 'utf8', timeout: 18_000, maxBuffer: 128 * 1024 };

// These fragments use APIs introduced in the lesson or are run after the
// described setup. Keep the question itself unchanged so the tested text is
// exactly what the learner sees.
const imports = new Map([
  ['w7-06-f', ['javax.swing.JButton']],
  ['w7-07-e', ['javax.swing.JCheckBox']],
  ['w8-12-e', ['java.util.concurrent.ConcurrentMap', 'java.util.concurrent.ConcurrentHashMap']],
  ['w9-09-d', ['java.util.function.IntUnaryOperator']],
  ['w9-11-d', ['java.util.Comparator']],
]);

function context(id, fragment) {
  switch (id) {
    case 'w6-11-b':
      return [
        'Path original = Files.writeString(Path.of("original.txt"), "Ready");',
        'Path archived = Files.move(original, Path.of("note.txt"));',
        fragment,
      ].join('\n');
    case 'w6-12-b':
      return ['Path log = Files.createTempFile("till", ".txt");', fragment].join('\n');
    case 'w7-09-e':
      return 'SwingUtilities.invokeAndWait(() -> {\n' + fragment + '\n});';
    default:
      return fragment;
  }
}

function mainClosingOffset(source, bodyStart) {
  let depth = 1;
  let offset = bodyStart;
  for (const token of tokenizeJava(source.slice(bodyStart))) {
    if (token === '{') depth++;
    if (token === '}' && --depth === 0) return offset;
    offset += token.length;
  }
  throw new Error('Worked example has no matching main brace');
}

function exerciseProgram(lesson, exercise) {
  assert.ok(exercise.code?.trim(), 'Output question requires Java source');
  if (mainSignature.test(exercise.code)) return exercise.code;
  const separated = exercise.code.split(/^\s*\/\/ Inside main\s*$/m);
  if (separated.length === 2) {
    const [declarations, statements] = separated;
    // Class declarations shown outside main can be nested for this standalone
    // runner. Preserve all statement text and any helper method bodies.
    const members = declarations.replace(/^class\s+/gm, 'static class ');
    return 'class Main {\n' + members + '\npublic static void main(String[] args) throws Exception {\n'
      + statements + '\n}\n}\n';
  }

  const { code } = lesson.example;
  const match = mainSignature.exec(code);
  assert.ok(match, 'Worked example requires a Java main entry point');
  const bodyStart = match.index + match[0].length;
  const supplemental = (imports.get(exercise.id) ?? []).map(name => 'import ' + name + ';\n').join('');
  const packageLine = /^(?:\s*package\s+[\w.]+;\s*)?/m.exec(code)[0].length;
  return code.slice(0, packageLine) + supplemental + code.slice(packageLine, bodyStart)
    + '\n' + context(exercise.id, exercise.code) + '\n' + code.slice(mainClosingOffset(code, bodyStart));
}

async function verify({ lesson, exercise }, scratch) {
  const source = exerciseProgram(lesson, exercise);
  const className = /\bpublic\s+(?:final\s+)?class\s+(\w+)\b/u.exec(source)?.[1] ?? 'Main';
  const mainClass = [/^\s*package\s+([\w.]+);/m.exec(source)?.[1], className].filter(Boolean).join('.');
  const outputDir = await mkdtemp(join(scratch, exercise.id + '-'));
  const filename = join(outputDir, className + '.java');
  const options = { ...parameters, cwd: outputDir };
  await writeFile(filename, source);
  await run(tool('javac'), ['--release', '17', '-encoding', 'UTF-8', '-d', outputDir, filename], options);
  const { stdout } = await run(tool('java'), [
    '-Djava.awt.headless=true', '-Djava.io.tmpdir=' + outputDir, '-cp', outputDir, mainClass,
  ], options);
  assert.equal(stdout.replaceAll('\r\n', '\n').replace(/\n$/, ''), exercise.answer);
}

assert.ok(questions.length, 'No Java output exercises found');
const failures = [];
const scratch = await mkdtemp(join(tmpdir(), 'quest-exercises-'));
let checked = 0;
try {
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < questions.length) {
      const item = questions[next++];
      try {
        await verify(item, scratch);
        checked++;
      } catch (error) {
        failures.push(item.exercise.id + '\n' + (error.stderr?.trim() || error.message));
      }
    }
  }));
  console.log('Java 17 output exercises checked: ' + checked + '/' + questions.length);
  if (failures.length) {
    console.error(failures.join('\n\n'));
    process.exitCode = 1;
  }
} finally {
  await rm(scratch, { recursive: true, force: true });
}
