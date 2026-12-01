import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { chromium } from 'playwright';
import { readCurriculum } from './read-curriculum.mjs';
import { runExerciseBrowserChecks } from '../tests/browser-exercises.mjs';
import { completeLesson, freshSave } from '../src/systems/save.js';

const { byId, inWeek, exerciseIndex } = await readCurriculum();
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ??
  (!process.env.QUEST_BUNDLED_CHROMIUM && existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const base = '/quest-for-coffee/';
const output = new URL('../test-results/', import.meta.url);
await mkdir(output, { recursive: true });

const port = await new Promise((resolve, reject) => {
  const socket = createServer();
  socket.once('error', reject);
  socket.listen(0, '127.0.0.1', () => {
    const { port } = socket.address();
    socket.close(error => error ? reject(error) : resolve(port));
  });
});
const url = process.env.QUEST_TEST_URL ?? `http://127.0.0.1:${port}${base}`;
const server = process.env.QUEST_TEST_URL ? undefined :
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { stdio: 'ignore' });
let browser;

try {
  await waitForSite();
  browser = await chromium.launch({ executablePath });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, acceptDownloads: true });
  observe(page, errors);
  await page.goto(url);
  await page.getByRole('heading', { name: 'Gilmorehill study trail' }).waitFor();
  assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme), 'dark');
  assert.equal(await page.locator('.map-frame').evaluate(el => getComputedStyle(el).cursor), 'auto');
  assert.equal(await page.locator('.map-week').count(), 9);
  assert.equal(await page.locator('.map-stop').count(), 13);
  assert.equal(await gate(page, 'w1-01').getAttribute('aria-current'), 'step');
  assert.equal(await gate(page, 'w1-02').isDisabled(), true);
  await screenshot(page, 'study-trail', { fullPage: true });
  await button(page, 'Week 9, Generics and lambdas').click();
  assert.equal(await page.locator('.map-stop').count(), 14);
  assert.equal(await gate(page, 'final').isDisabled(), true);
  await button(page, 'Week 2, Objects and state').click();
  await page.getByRole('heading', { name: 'Objects and state' }).waitFor();
  assert.equal(await gate(page, 'w2-01').isDisabled(), true);
  assert.equal(await page.locator('.map-stop[aria-current="step"]').count(), 0);
  await page.reload();
  await page.getByRole('heading', { name: 'Objects and state' }).waitFor();
  await button(page, 'Week 1, Java foundations').click();
  await gate(page, 'w1-01').click();
  await page.getByRole('heading', { name: byId.get('w1-01').title }).waitFor();
  await page.getByText(byId.get('w1-01').practiceDetail, { exact: true }).waitFor();
  await screenshot(page, 'lesson');
  await button(page, 'Begin practice').click();

  const exercises = byId.get('w1-01').exercises;
  const wrong = exercises[0].answer === 0 ? 1 : 0;
  await selectOption(page, wrong);
  await button(page, 'Check answer').click();
  await page.getByText('Try another answer', { exact: true }).waitFor();
  await button(page, 'Get hint').click();
  await page.getByText(exercises[0].hint, { exact: true }).waitFor();
  await page.reload();
  await page.getByText(exercises[0].prompt, { exact: true }).waitFor();
  await page.getByText(exercises[0].hint, { exact: true }).waitFor();
  for (const [index, exercise] of exercises.entries()) {
    const isApplied = exercise.id.endsWith('-applied');
    if (isApplied) {
      const wrongOption = exercise.answer === 0 ? 1 : 0;
      await selectOption(page, wrongOption);
      await button(page, 'Check answer').click();
      await page.locator('.q-feedback').getByText(exercise.feedback[wrongOption], { exact: false }).waitFor();
      await screenshot(page, 'applied-feedback');
    }
    await answer(page, exercise);
    await button(page, 'Check answer').click();
    if (isApplied) await page.locator('.q-feedback').getByText(exercise.explanation, { exact: true }).waitFor();
    const artefact = { multi: 'multi-select', blank: 'missing-code', order: 'code-ordering' }[exercise.type];
    if (artefact) await screenshot(page, artefact);
    await button(page, index === exercises.length - 1 ? 'Finish' : 'Continue').click();
  }
  await page.getByRole('heading', { name: 'Lesson complete' }).waitFor();
  assert.ok((await page.locator('.reward').innerText()).includes(`${exercises.length} / ${exercises.length}`));
  const expectedBeans = String(40 + 10 * (exercises.length - 2) + 5 * 2);
  assert.equal(await page.locator('#hud-beans').innerText(), expectedBeans);
  await button(page, 'Return to map').click();
  assert.equal(await gate(page, 'w1-01').getAttribute('data-state'), 'complete');
  assert.equal(await gate(page, 'w1-02').getAttribute('aria-current'), 'step');
  assert.equal(await gate(page, 'w1-02').isEnabled(), true);
  assert.equal(await gate(page, 'w1-03').isDisabled(), true);
  await screenshot(page, 'trail-progress');
  await page.reload();
  await page.getByRole('heading', { name: 'Gilmorehill study trail' }).waitFor();
  assert.equal(await page.locator('#hud-beans').innerText(), expectedBeans);

  await button(page, 'Revision').click();
  await page.getByText('Earlier mistakes · 2', { exact: true }).waitFor();
  await button(page, 'Close').click();
  await button(page, 'Progress').click();
  await screenshot(page, 'progress');
  await button(page, 'Close').click();
  await button(page, 'Settings').click();
  const pointer = page.getByLabel('Campus pointer');
  await pointer.selectOption('cone');
  assert.match(await page.locator('.map-frame').evaluate(el => getComputedStyle(el).cursor), /^url/);
  assert.match(await gate(page, 'w1-02').evaluate(el => getComputedStyle(el).cursor), /^url/);
  await pointer.selectOption('system');
  assert.equal(await page.locator('.map-frame').evaluate(el => getComputedStyle(el).cursor), 'auto');
  const mute = page.getByLabel('Mute all audio');
  await mute.check();
  const exported = page.waitForEvent('download');
  await button(page, 'Export save').click();
  const file = await (await exported).path();
  await page.locator('#save-import').setInputFiles(file);
  await page.getByText('Save imported.', { exact: true }).waitFor();
  assert.equal(await mute.isChecked(), true);
  await button(page, 'Close').click();

  await button(page, 'Continue course').click();
  const second = byId.get('w1-02');
  await page.getByRole('heading', { name: second.title }).waitFor();
  await button(page, 'Begin practice').click();
  for (const exercise of second.exercises) {
    if (exercise.type === 'multi') {
      await answer(page, exercise);
      await screenshot(page, 'multi-select');
      break;
    }
    await answer(page, exercise);
    await button(page, 'Check answer').click();
    await button(page, 'Continue').click();
  }
  await button(page, 'Close').click();
  await direct(page, 'library');
  await page.getByRole('heading', { name: 'Java reference' }).waitFor();
  await page.getByLabel('Find a Java concept').fill('wildcards');
  assert.ok(await page.locator('#reference-results details').count());
  await screenshot(page, 'library');

  await direct(page, 'exam');
  await button(page, 'Start examination').click();
  await page.getByRole('heading', { name: 'IOOP2 examination' }).waitFor();
  assert.equal(await button(page, 'Check answer').count(), 0);
  for (let i = 0; i < 10; i++) await button(page, 'Skip').click();
  await page.getByRole('heading', { name: 'Examination results' }).waitFor();
  await page.getByText('Accuracy by concept').waitFor();
  await page.getByText('Review 10 questions', { exact: true }).click();
  const review = page.locator('.answer-review').first();
  await review.getByText('No answer submitted', { exact: true }).waitFor();
  await review.getByText('Correct answer', { exact: true }).waitFor();
  assert.deepEqual(errors, [], 'Production journey has no failed requests or browser errors');
  console.log('PASS production desktop: map selection and save, lesson, mistake, hint, draft reload, reward, unlock, review, import/export, library and examination.');

  const seeded = freshSave();
  for (const lesson of inWeek(1)) completeLesson(seeded, lesson.id, { score: 6, total: 6, firstCorrect: 6 });
  const display = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  observe(display, errors);
  await display.addInitScript(value => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', 'true');
    localStorage.setItem('quest-for-coffee.save.v1', JSON.stringify(value));
  }, seeded);
  await display.goto(url);
  assert.equal(await gate(display, 'boss-1').getAttribute('aria-current'), 'step');
  await gate(display, 'boss-1').click();
  await button(display, 'Guided challenge').click();
  await display.locator('.q-exercise').waitFor();
  await screenshot(display, 'weekly-challenge');
  for (let i = 0; i < 10; i++) {
    const id = await exerciseBox(display).getAttribute('data-exercise-id');
    const question = exerciseIndex.get(id)?.exercise;
    assert.ok(question, 'Weekly challenge exercise belongs to the registry');
    await answer(display, question);
    await button(display, 'Check answer').click();
    await button(display, i === 9 ? 'Finish' : 'Continue').click();
  }
  await display.getByRole('heading', { name: 'Assessment passed' }).waitFor();
  assert.match(await display.locator('.reward').innerText(), /\+250/);
  await button(display, 'Return to map').click();
  assert.equal(await gate(display, 'boss-1').getAttribute('data-state'), 'complete');
  await button(display, 'Week 2, Objects and state').click();
  assert.equal(await gate(display, 'w2-01').isEnabled(), true);
  assert.equal(await gate(display, 'w2-01').getAttribute('aria-current'), 'step');
  await display.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  observe(mobile, errors);
  await mobile.goto(url);
  await mobile.getByRole('heading', { name: 'Gilmorehill study trail' }).waitFor();
  await screenshot(mobile, 'mobile-campus');
  const toolbar = mobile.getByRole('navigation', { name: 'Study tools' });
  assert.equal(await toolbar.evaluate(el => getComputedStyle(el).position), 'fixed');
  await button(mobile, 'Week 1, Java foundations').tap();
  await gate(mobile, 'w1-01').tap();
  await mobile.getByRole('heading', { name: byId.get('w1-01').title }).waitFor();
  await screenshot(mobile, 'mobile-lesson');
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await mobile.close();
  assert.deepEqual(errors, [], 'Screens and mobile loading without browser errors or missing assets');
  await runExerciseBrowserChecks(browser, url);
  console.log('PASS production mobile, map checkpoints and assessment gating; all 14 interaction formats passed the isolated browser fixture.');
} finally {
  await browser?.close();
  server?.kill();
}

function button(page, name) {
  return page.getByRole('button', { name, exact: true });
}

async function direct(page, path) {
  await page.goto(new URL('#' + path, url).href);
}

async function screenshot(page, name, options = {}) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.screenshot({ ...options, path: new URL(name + '.png', output).pathname, animations: 'disabled' });
}

function observe(page, errors) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });
}

async function waitForSite() {
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(url)).ok) return; }
    catch { /* Wait for preview to bind. */ }
    await new Promise(resolve => setTimeout(resolve, 125));
  }
  throw new Error('Production build did not respond at ' + url);
}

function gate(page, id) {
  return page.locator(`.map-stop[data-checkpoint="${id}"]`);
}

function exerciseBox(page) {
  return page.locator('.q-exercise');
}

async function selectOption(page, index) {
  await exerciseBox(page).locator('.q-choice input').nth(index).check();
}

async function answer(page, exercise) {
  const box = exerciseBox(page);
  const value = exercise.answer;
  if (exercise.type === 'multi') {
    for (const index of value) await selectOption(page, index);
  } else if (exercise.type === 'truefalse') {
    await selectOption(page, value ? 0 : 1);
  } else if (exercise.type === 'blank') {
    for (const [i, part] of [].concat(value).entries()) await box.getByLabel('Blank ' + (i + 1)).fill(part);
  } else if (exercise.type === 'output' || exercise.type === 'fix') {
    await box.locator('textarea').fill(value);
  } else if (exercise.type === 'match') {
    for (const [i, index] of value.entries()) await box.locator('select').nth(i).selectOption(String(index));
  } else if (exercise.type === 'construct') {
    for (const index of value) await box.locator('.q-token-bank [data-token="' + index + '"]').click();
  } else if (exercise.type === 'order') {
    for (const [position, index] of value.entries()) {
      const line = box.locator('.q-order-line').filter({ hasText: exercise.options[index].trim() }).first();
      let actual = await line.evaluate(row => [...row.parentElement.children].indexOf(row));
      while (actual > position) {
        await line.getByRole('button', { name: /Move line .* up/ }).click();
        actual--;
      }
    }
  } else {
    await selectOption(page, value);
  }
}
