import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { chromium } from 'playwright';
import { readCurriculum } from './read-curriculum.mjs';
import { runExerciseBrowserChecks } from '../tests/browser-exercises.mjs';
import { completeBoss, completeLesson, freshSave } from '../src/systems/save.js';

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
  await page.getByRole('heading', { name: 'Quest for Coffee.' }).waitFor();
  await screenshot(page, 'title');
  await page.screenshot({ path: new URL('duck-close-up.png', output).pathname, clip: { x: 775, y: 475, width: 200, height: 175 } });
  await button(page, 'New adventure').click();
  await page.getByRole('button', { name: 'Interact' }).waitFor();
  assert.equal(await page.locator('#campus').evaluate(el => getComputedStyle(el).cursor), 'auto');
  await screenshot(page, 'jms');
  await page.keyboard.down('d');
  await page.waitForTimeout(70);
  await page.keyboard.up('d');
  await button(page, 'Map').click();
  await button(page, 'Go to next checkpoint').click();
  await page.getByRole('heading', { name: byId.get('w1-01').title }).waitFor();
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
    await answer(page, exercise);
    await button(page, 'Check answer').click();
    const artefact = { multi: 'multi-select', blank: 'missing-code', order: 'code-ordering' }[exercise.type];
    if (artefact) await screenshot(page, artefact);
    await button(page, index === exercises.length - 1 ? 'Finish' : 'Continue').click();
  }
  await page.getByRole('heading', { name: 'Lesson complete' }).waitFor();
  assert.match(await page.locator('.reward').innerText(), /6 \/ 6/);
  assert.equal(await page.locator('#hud-beans').innerText(), '95');
  await button(page, 'Return to campus').click();
  await button(page, 'Map').click();
  assert.equal(await page.locator('[data-checkpoint="w1-02"]').first().isEnabled(), true);
  assert.equal(await page.locator('[data-checkpoint="w1-03"]').isDisabled(), true);
  await screenshot(page, 'campus-overview');
  await page.reload();
  await page.getByRole('heading', { name: 'Campus checkpoints' }).waitFor();
  assert.equal(await page.locator('#hud-beans').innerText(), '95');

  await button(page, 'Close').click();
  await button(page, 'Revision').click();
  await page.getByText('Earlier mistakes · 1', { exact: true }).waitFor();
  await button(page, 'Close').click();
  await page.keyboard.press('Escape');
  await button(page, 'Progress').click();
  await screenshot(page, 'progress');
  await button(page, 'Close').click();
  await page.keyboard.press('Escape');
  await button(page, 'Settings').click();
  const pointer = page.getByLabel('Campus pointer');
  await pointer.selectOption('cone');
  assert.match(await page.locator('#campus').evaluate(el => getComputedStyle(el).cursor), /^url/);
  await pointer.selectOption('system');
  assert.equal(await page.locator('#campus').evaluate(el => getComputedStyle(el).cursor), 'auto');
  const mute = page.getByLabel('Mute all audio');
  await mute.check();
  await page.getByLabel('Lighting').selectOption('night');
  const exported = page.waitForEvent('download');
  await button(page, 'Export save').click();
  const file = await (await exported).path();
  await page.locator('#save-import').setInputFiles(file);
  await page.getByText('Save imported.', { exact: true }).waitFor();
  assert.equal(await mute.isChecked(), true);
  await button(page, 'Close').click();
  await screenshot(page, 'night');

  await page.keyboard.press('Escape');
  await button(page, 'Focus Mode').click();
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
  assert.deepEqual(errors, [], 'Production journey has no failed requests or browser errors');
  console.log('PASS production desktop: movement, lesson, mistake, hint, draft reload, reward, unlock, review, import/export, focus, library and examination.');

  const seeded = freshSave();
  for (let week = 1; week <= 8; week++) {
    if (week === 1) {
      for (const lesson of inWeek(1)) completeLesson(seeded, lesson.id, { score: 6, total: 6, firstCorrect: 6 });
    }
    completeBoss(seeded, 'boss-' + week, { score: 10, total: 10 });
  }
  delete seeded.bosses['boss-1'];
  seeded.mode = 'explore';
  const display = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  observe(display, errors);
  await display.addInitScript(value => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', 'true');
    localStorage.setItem('quest-for-coffee.save.v1', JSON.stringify(value));
  }, seeded);
  await direct(display, 'boss/boss-1');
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
  await display.getByRole('heading', { name: 'Challenge cleared' }).waitFor();
  assert.match(await display.locator('.reward').innerText(), /\+250/);
  await button(display, 'Close').click();
  await button(display, 'Map').click();
  assert.equal(await display.locator('[data-checkpoint="w2-01"]').last().isEnabled(), true);
  await direct(display, 'shop');
  await display.getByRole('heading', { name: 'Coffee shop' }).waitFor();
  await display.locator('[data-purchase="mint"]').click();
  await display.locator('[data-equip="mint"]').click();
  await display.getByText('Equipped', { exact: true }).waitFor();
  await screenshot(display, 'coffee-shop');
  await button(display, 'Close').click();

  await display.close();
  for (const [position, filename, title] of [
    ['w2-01','boyd-orr','Boyd Orr Building'], ['w6-01','qmu','Queen Margaret Union'],
    ['w9-03','gilbert-scott','Gilbert Scott Building'],
  ]) {
    const landmark = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    observe(landmark, errors);
    await landmark.addInitScript(value => localStorage.setItem('quest-for-coffee.save.v1', JSON.stringify(value)),
      { ...seeded, position });
    await direct(landmark, 'campus');
    await landmark.locator('#area-card').getByText(title, { exact: true }).waitFor();
    await screenshot(landmark, filename);
    await landmark.close();
  }

  const interior = await browser.newPage({ viewport: { width: 1173, height: 823 }, deviceScaleFactor: 1.25 });
  observe(interior, errors);
  await interior.addInitScript(value => localStorage.setItem('quest-for-coffee.save.v1', JSON.stringify(value)),
    { ...seeded, location: { room: 'jms', floor: 0, x: 224, y: 224 } });
  await direct(interior, 'campus');
  await interior.getByText('James McCune Smith Learning Hub · Interior', { exact: true }).waitFor();
  const aligned = await interior.locator('#campus').evaluate(canvas => {
    const ratio = canvas.getBoundingClientRect().width * devicePixelRatio / canvas.width;
    return Math.abs(ratio - Math.round(ratio)) < .001;
  });
  assert.equal(aligned, true, 'world pixels scale by a whole number of physical pixels');
  await screenshot(interior, 'jms-interior');
  await interior.keyboard.press('e');
  await interior.locator('#area-card').getByText('James McCune Smith Learning Hub', { exact: true }).waitFor();
  await interior.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  observe(mobile, errors);
  await mobile.goto(url);
  await button(mobile, 'New adventure').tap();
  await mobile.getByRole('button', { name: 'Move up' }).waitFor();
  await screenshot(mobile, 'mobile-campus');
  await button(mobile, 'Interact').tap();
  await mobile.getByRole('heading', { name: byId.get('w1-01').title }).waitFor();
  await screenshot(mobile, 'mobile-lesson');
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await mobile.close();
  assert.deepEqual(errors, [], 'Screens and mobile loading without browser errors or missing assets');
  await runExerciseBrowserChecks(browser, url);
  console.log('PASS production mobile and landmarks; all 14 interaction formats passed the isolated browser fixture.');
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

async function screenshot(page, name) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.screenshot({ path: new URL(name + '.png', output).pathname, animations: 'disabled' });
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
