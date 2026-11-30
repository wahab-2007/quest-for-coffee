import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawn } from 'node:child_process';
import { readCurriculum } from './read-curriculum.mjs';

const { ordered } = await readCurriculum();
const jdk = process.env.JAVA_HOME;
const tool = name => jdk ? join(jdk, 'bin', name) : name;
const normalise = value => value.replaceAll('\r\n', '\n').trimEnd();
const scratch = await mkdtemp(join(tmpdir(), 'quest-java-'));
const failures = [];
const outcomes = { run: 0, compile: 0 };

function execute(command, args, cwd, input = '') {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, timeout: 18000 });
    let output = '';
    let errors = '';
    child.stdout.setEncoding('utf8').on('data', chunk => { output += chunk; });
    child.stderr.setEncoding('utf8').on('data', chunk => { errors += chunk; });
    child.stdin.on('error', reject);
    child.stdin.end(input);
    child.on('error', reject);
    child.on('close', (code, signal) => {
      if (code === 0) resolve(output);
      else reject(new Error(`${command}: ${signal ?? code}\n${errors}`));
    });
  });
}

async function verify(lesson) {
  const folder = await mkdtemp(join(scratch, lesson.id + '-'));
  const { code, output, mode, stdin } = lesson.example;
  const main = /\bpublic\s+(?:final\s+)?class\s+(\w+)/.exec(code)?.[1] ?? 'Main';
  const qualified = [/^\s*package\s+([\w.]+);/m.exec(code)?.[1], main].filter(Boolean).join('.');
  const source = join(folder, main + '.java');
  await writeFile(source, code);
  await execute(tool('javac'), ['--release', '17', '-encoding', 'UTF-8', '-d', folder, source], dirname(source));
  if (mode === 'compile') {
    outcomes.compile++;
    return;
  }
  const actual = await execute(tool('java'), ['-Djava.awt.headless=true', '-cp', folder, qualified], folder, stdin);
  assert.equal(normalise(actual), normalise(output));
  outcomes.run++;
}

try {
  assert.ok(ordered.length, 'Curriculum examples are required');
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < ordered.length) {
      const lesson = ordered[next++];
      try { await verify(lesson); }
      catch (error) { failures.push(`${lesson.id}: ${error.message}`); }
    }
  }));
  console.log(`Java 17 verification: ${outcomes.run} compiled and ran, ${outcomes.compile} compiled only, ${failures.length} failed.`);
  if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
} finally {
  await rm(scratch, { recursive: true, force: true });
}
