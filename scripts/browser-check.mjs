import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { chromium } from 'playwright';
import { readCurriculum } from './read-curriculum.mjs';
import { runExerciseBrowserChecks } from '../tests/browser-exercises.mjs';
import { completeLesson, freshSave } from '../src/systems/save.js';

const { ordered, byId, inWeek, exerciseIndex } = await readCurriculum();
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
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, acceptDownloads: true, reducedMotion: 'no-preference' });
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  observe(page, errors);
  await page.goto(url);
  await page.getByRole('heading', { name: 'Java study route' }).waitFor();
  assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme), 'dark');
  assert.equal(await page.locator('.course-week').count(), 10);
  assert.equal(await page.locator('.checkpoint').count(), 118 + inWeek(0).length);
  const desktopBackdrop = await paintedBackdrop(page, '#space-drift');
  assert.equal(await page.locator('#space-drift-mobile').isVisible(), false);
  await assertBackdropMoves(page, '#space-drift');
  assert.equal(await gate(page, 'w1-01').getAttribute('aria-current'), 'step');
  assert.equal(await page.locator('.checkpoint:disabled').count(), 0);
  assert.equal(await page.locator('#course-progress').innerText(), `0 / ${ordered.length} lessons complete`);
  assert.equal(await page.locator('.course-week[data-week="1"] .week-state').innerText(), '0 / 12 lessons');
  await screenshot(page, 'astro-route', { fullPage: true });
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').innerText(), 'Skip to course');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'map-title');
  const weekTwo = page.locator('.course-week[data-week="2"]');
  assert.equal(await weekTwo.getAttribute('open'), null);
  await weekTwo.locator('summary').click();
  assert.equal(await gate(page, 'w2-01').isVisible(), true);
  await gate(page, 'w2-01').click();
  await page.getByRole('heading', { name: byId.get('w2-01').title }).waitFor();
  await button(page, 'Close').click();
  await direct(page, 'boss/final');
  await page.getByRole('heading', { name: 'Final assessment' }).waitFor();
  await button(page, 'Guided practice').waitFor();
  await button(page, 'Close').click();
  await gate(page, 'w1-01').click();
  await page.getByRole('heading', { name: byId.get('w1-01').title }).waitFor();
  const explanation = page.getByRole('region', { name: 'Explanation', exact: true });
  const practice = page.getByRole('region', { name: 'Practice', exact: true });
  const exercises = byId.get('w1-01').exercises;
  await practice.getByText(exercises[0].prompt, { exact: true }).waitFor();
  const explanationBox = await explanation.boundingBox();
  const practiceBox = await practice.boundingBox();
  assert.ok(explanationBox.x + explanationBox.width <= practiceBox.x + 1, 'Lesson and practice are side by side');
  await page.getByText(byId.get('w1-01').walkthrough[0], { exact: true }).waitFor();
  await page.getByText(byId.get('w1-01').practiceDetail, { exact: true }).waitFor();
  const variable = explanation.getByRole('button', { name: 'variable', exact: true }).first();
  const definition = page.getByRole('tooltip');
  await variable.hover();
  await definition.getByText('Variable', { exact: true }).waitFor();
  await screenshot(page, 'astro-definition');
  await page.keyboard.press('Escape');
  assert.equal(await definition.isVisible(), false);
  await variable.focus();
  await definition.getByText('Variable', { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.lesson-teach code.java-inline').getByText('public static void main(String[] args)', { exact: true }).waitFor();
  await page.locator('.lesson-teach code.java-inline').getByText('int tickets = 3;', { exact: true }).waitFor();
  await assertBackdropStill(desktopBackdrop, 'while the lesson is open');
  await screenshot(page, 'lesson');
  const notes = page.locator('.concept-notes');
  assert.equal(await notes.getAttribute('open'), null);
  await notes.locator('summary').click();
  await notes.getByText(byId.get('w1-01').steps[0], { exact: true }).waitFor();
  await button(page, 'Copy code').click();
  await page.getByText('Java code copied.', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), byId.get('w1-01').example.code);

  const readPosition = await explanation.evaluate(pane => pane.scrollTop);
  const wrong = exercises[0].answer === 0 ? 1 : 0;
  await selectOption(page, wrong);
  await button(page, 'Check answer').click();
  await page.getByText('Try another answer', { exact: true }).waitFor();
  await button(page, 'Get hint').click();
  await page.getByText(exercises[0].hint, { exact: true }).waitFor();
  assert.equal(await explanation.evaluate(pane => pane.scrollTop), readPosition, 'Practice preserves explanation scroll position');
  assert.equal(await notes.evaluate(details => details.open), true, 'Practice preserves open concept notes');
  await page.reload();
  await page.getByText(exercises[0].prompt, { exact: true }).waitFor();
  await page.getByText(exercises[0].hint, { exact: true }).waitFor();
  await explanation.getByText(byId.get('w1-01').walkthrough[0], { exact: true }).waitFor();
  await button(page, 'Close').click();
  await assertBackdropMoves(page, '#space-drift');
  assert.equal(await gate(page, 'w1-01').locator('.checkpoint-status').innerText(), 'In progress');
  await page.reload();
  assert.equal(await page.locator('#resume-position').innerText(), `Question 1 of ${exercises.length}`);
  await page.evaluate(() => window.scrollTo(0, 0));
  await screenshot(page, 'astro-resume');
  await button(page, 'Resume lesson').click();
  await page.getByText(exercises[0].hint, { exact: true }).waitFor();
  for (const [index, exercise] of exercises.entries()) {
    const isApplied = exercise.id.endsWith('-applied');
    if (isApplied) {
      await page.locator('.q-prompt code.java-inline').getByText('int orderCount = 4;', { exact: true }).waitFor();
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
  assert.ok((await page.locator('.results').innerText()).includes(`${exercises.length} / ${exercises.length}`));
  assert.doesNotMatch(await page.locator('.results').innerText(), /beans|XP/i);
  await button(page, 'Course route').click();
  assert.match(await gate(page, 'w1-01').getAttribute('data-state'), /completed|revision/);
  assert.equal(await gate(page, 'w1-02').getAttribute('aria-current'), 'step');
  assert.equal(await gate(page, 'w1-02').isEnabled(), true);
  assert.equal(await gate(page, 'w1-03').isEnabled(), true);
  assert.equal(await page.locator('.course-week[data-week="1"] .week-state').innerText(), '1 / 12 lessons');
  assert.equal(await page.locator('#resume-position').isVisible(), false);
  await page.reload();
  await page.getByRole('heading', { name: 'Java study route' }).waitFor();
  assert.equal(await page.locator('#course-progress').innerText(), `1 / ${ordered.length} lessons complete`);

  await button(page, 'Revision').click();
  await page.getByText('Earlier mistakes · 2', { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator(':focus').innerText(), 'Revision');
  await button(page, 'Settings').click();
  const theme = page.getByRole('combobox', { name: 'Theme', exact: true });
  const themeIds = await theme.locator('option').evaluateAll(options => options.map(option => option.value));
  assert.equal(themeIds.length, 21);
  assert.equal(new Set(themeIds).size, themeIds.length);
  assert.equal(themeIds[0], 'astro');
  assert.equal(await theme.inputValue(), 'astro');
  const astro = await currentPalette(page);
  assert.equal(astro.theme, 'astro');
  assert.ok(astro.page);
  const alternate = themeIds[1];
  await theme.selectOption(alternate);
  const selected = await currentPalette(page);
  assert.equal(selected.theme, alternate);
  assert.ok(selected.page);
  assert.notEqual(selected.page, astro.page);
  assert.notEqual(selected.background, astro.background);
  await page.reload();
  await theme.waitFor();
  assert.equal(await theme.inputValue(), alternate);
  assert.deepEqual(await currentPalette(page), selected);

  const mute = page.getByLabel('Mute all audio');
  await mute.check();
  const exported = page.waitForEvent('download');
  await button(page, 'Export save').click();
  const file = await (await exported).path();
  await theme.selectOption('astro');
  await mute.uncheck();
  assert.deepEqual(await currentPalette(page), astro);
  await page.locator('#save-import').setInputFiles(file);
  await page.getByText('Save imported.', { exact: true }).waitFor();
  assert.equal(await mute.isChecked(), true);
  assert.equal(await theme.inputValue(), alternate);
  assert.deepEqual(await currentPalette(page), selected);
  await theme.selectOption('astro');
  assert.deepEqual(await currentPalette(page), astro);
  await button(page, 'Close').click();

  await button(page, 'Next checkpoint').click();
  const second = byId.get('w1-02');
  await page.getByRole('heading', { name: second.title }).waitFor();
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
  await button(page, 'Close').click();

  await button(page, 'Exams').click();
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
  console.log('PASS production desktop: course progression, lesson feedback and draft reload, review, theme switching and persistence, save import/export, library and examination.');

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
  await button(display, 'Guided practice').click();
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
  assert.match(await display.locator('.results').innerText(), /10 \/ 10/);
  await button(display, 'Course route').click();
  assert.equal(await gate(display, 'boss-1').getAttribute('data-state'), 'perfect');
  assert.equal(await gate(display, 'w2-01').isVisible(), true);
  assert.equal(await gate(display, 'w2-01').isEnabled(), true);
  assert.equal(await gate(display, 'w2-01').getAttribute('aria-current'), 'step');
  await display.close();

  const starter = await browser.newPage({ viewport: { width: 1200, height: 850 } });
  observe(starter, errors);
  await starter.goto(url);
  await button(starter, 'Glossary').click();
  await starter.getByRole('heading', { name: 'Java glossary' }).waitFor();
  await starter.getByLabel('Find a Java term').fill('short circuit');
  await starter.getByText('Short-circuiting', { exact: true }).waitFor();
  await screenshot(starter, 'astro-glossary');
  await button(starter, 'Close').click();
  await button(starter, 'Start from zero').click();
  const first = inWeek(0)[0];
  await starter.getByRole('heading', { name: first.title }).waitFor();
  await screenshot(starter, 'astro-beginner');
  await starter.getByRole('button', { name: 'quotation marks', exact: true }).hover();
  await starter.getByRole('tooltip').getByText('Quotation marks', { exact: true }).waitFor();
  await starter.keyboard.press('Escape');
  await finishLesson(starter, first, 'Finish');
  await starter.getByRole('heading', { name: 'Lesson complete' }).waitFor();
  await button(starter, 'Course route').click();
  assert.equal(await gate(starter, 'w0-01').getAttribute('data-state'), 'perfect');
  assert.equal(await gate(starter, 'w0-02').isEnabled(), true);
  assert.equal(await gate(starter, 'w1-01').isEnabled(), true);
  assert.equal(await starter.locator('#course-progress').innerText(), `1 / ${ordered.length} lessons complete`);
  await button(starter, 'Continue basics').click();
  await starter.getByRole('heading', { name: inWeek(0)[1].title }).waitFor();
  await starter.close();

  const remaining = [ordered[0], inWeek(1)[1], ordered.at(-1)];
  const progress = freshSave();
  for (const lesson of ordered.filter(lesson => !remaining.includes(lesson))) {
    const total = lesson.exercises.length;
    completeLesson(progress, lesson.id, { score: total, total, firstCorrect: total });
  }
  const continuous = await browser.newPage({ viewport: { width: 1200, height: 850 } });
  observe(continuous, errors);
  await continuous.addInitScript(value => {
    if (!localStorage.getItem('quest-for-coffee.save.v1')) {
      localStorage.setItem('quest-for-coffee.save.v1', JSON.stringify(value));
    }
  }, progress);
  await continuous.goto(url);
  await button(continuous, 'Start continuous course').click();
  await continuous.getByRole('heading', { name: remaining[0].title }).waitFor();
  await continuous.getByText(`Continuous course · Lesson 1 of ${ordered.length}`, { exact: true }).waitFor();
  await answer(continuous, remaining[0].exercises[0]);
  await continuous.reload();
  await continuous.getByRole('heading', { name: remaining[0].title }).waitFor();
  assert.equal(await exerciseBox(continuous).locator('input[type="radio"]:checked').count(), 1);
  await finishLesson(continuous, remaining[0], 'Next lesson');
  await continuous.getByRole('heading', { name: remaining[1].title }).waitFor();
  assert.equal(await continuous.locator('#panel').evaluate(dialog => dialog.open), true);
  await screenshot(continuous, 'astro-continuous');
  await button(continuous, 'Close').click();
  assert.equal(await continuous.locator('#course-meter').evaluate(meter => meter.value), ordered.length - 2);
  assert.equal(await gate(continuous, remaining[0].id).getAttribute('data-state'), 'perfect');
  await button(continuous, 'Resume continuous course').click();
  await continuous.getByRole('heading', { name: remaining[1].title }).waitFor();
  await finishLesson(continuous, remaining[1], 'Next lesson');
  await continuous.getByRole('heading', { name: remaining[2].title }).waitFor();
  await finishLesson(continuous, remaining[2], 'Finish course');
  await continuous.getByRole('heading', { name: 'Course complete' }).waitFor();
  await button(continuous, 'Back to course').click();
  assert.equal(await continuous.locator('#course-progress').innerText(), `${ordered.length} / ${ordered.length} lessons complete`);
  assert.equal(await continuous.locator('#course-meter').evaluate(meter => meter.position), 1);
  await button(continuous, 'Review continuous course').click();
  await continuous.getByRole('heading', { name: remaining[0].title }).waitFor();
  await continuous.close();
  console.log('PASS continuous course, shared progress, draft resume, and completion across weeks without assessments.');

  const reduced = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' });
  observe(reduced, errors);
  await reduced.goto(url);
  const reducedBackdrop = await paintedBackdrop(reduced, '#space-drift');
  await assertBackdropStill(reducedBackdrop, 'with system reduced motion');
  await reduced.emulateMedia({ reducedMotion: 'no-preference' });
  await assertBackdropMoves(reduced, '#space-drift');
  await button(reduced, 'Settings').click();
  await reduced.getByLabel('Reduce motion', { exact: true }).check();
  await button(reduced, 'Close').click();
  await assertBackdropStill(reducedBackdrop, 'with the in-app reduced-motion setting');
  await reduced.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  observe(mobile, errors);
  await mobile.goto(url);
  await mobile.getByRole('heading', { name: 'Java study route' }).waitFor();
  const mobileBackdrop = await paintedBackdrop(mobile, '#space-drift-mobile');
  assert.equal(await mobile.locator('#space-drift').isVisible(), false);
  assert.equal(await mobileBackdrop.evaluate(layer => Boolean(layer.closest('.page-intro'))), true);
  assert.ok((await mobile.getByRole('link', { name: 'Astro Java' }).boundingBox()).y >= 0);
  await screenshot(mobile, 'astro-mobile');
  await gate(mobile, 'w1-01').tap();
  await mobile.getByRole('heading', { name: byId.get('w1-01').title }).waitFor();
  await screenshot(mobile, 'astro-mobile-lesson');
  await mobile.getByRole('button', { name: 'variable', exact: true }).first().tap();
  await mobile.getByRole('tooltip').getByText('Variable', { exact: true }).waitFor();
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const mobileExplanation = await mobile.getByRole('region', { name: 'Explanation', exact: true }).boundingBox();
  const mobilePractice = await mobile.getByRole('region', { name: 'Practice', exact: true }).boundingBox();
  assert.ok(mobileExplanation.y < mobilePractice.y, 'Mobile keeps practice below the explanation');
  await button(mobile, 'Practice').tap();
  assert.equal(await mobile.locator(':focus').getAttribute('id'), 'practice-title');
  assert.ok(await mobile.locator('.lesson-workspace').evaluate(workspace => workspace.scrollTop > 0));
  await screenshot(mobile, 'astro-mobile-practice');
  await mobile.close();
  assert.deepEqual(errors, [], 'Screens and mobile loading without browser errors or missing assets');
  await runExerciseBrowserChecks(browser, url);
  console.log('PASS ambient artwork: desktop motion, lesson pause and resume, static reduced motion, and mobile hero layout.');
  console.log('PASS production mobile and open checkpoints; all 14 interaction formats passed the isolated browser fixture.');
} finally {
  await browser?.close();
  server?.kill();
}

function button(page, name) {
  return page.getByRole('button', { name, exact: true });
}

async function finishLesson(page, lesson, finishLabel) {
  for (const [index, exercise] of lesson.exercises.entries()) {
    await answer(page, exercise);
    await button(page, 'Check answer').click();
    await button(page, index === lesson.exercises.length - 1 ? finishLabel : 'Continue').click();
  }
}

async function currentPalette(page) {
  return page.locator('html').evaluate(root => {
    const styles = getComputedStyle(root);
    return {
      theme: root.dataset.theme,
      page: styles.getPropertyValue('--page').trim(),
      background: styles.backgroundColor,
    };
  });
}

async function paintedBackdrop(page, selector) {
  const layer = page.locator(selector);
  await layer.waitFor();
  assert.equal(await layer.getAttribute('aria-hidden'), 'true');
  assert.equal(await layer.evaluate(canvas => getComputedStyle(canvas).pointerEvents), 'none');
  await page.waitForFunction(selector => {
    const canvas = document.querySelector(selector);
    if (!canvas?.width || !canvas.height) return false;
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    for (let alpha = 3; alpha < pixels.length; alpha += 4) {
      if (pixels[alpha] > 0) return true;
    }
    return false;
  }, selector, { polling: 100, timeout: 5000 });
  return layer;
}

async function assertBackdropMoves(page, selector) {
  // A second change distinguishes motion from a single initial paint or resize.
  for (let i = 0; i < 2; i++) {
    const initial = await page.locator(selector).evaluate(canvas => canvas.toDataURL());
    await page.waitForFunction(({ selector, initial }) => document.querySelector(selector).toDataURL() !== initial,
      { selector, initial }, { polling: 100, timeout: 5000 });
  }
}

async function assertBackdropStill(layer, reason) {
  const still = await layer.evaluate(async canvas => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const initial = canvas.toDataURL();
    await new Promise(resolve => setTimeout(resolve, 350));
    return canvas.toDataURL() === initial;
  });
  assert.ok(still, `The backdrop frame stays unchanged ${reason}`);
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
  return page.locator(`.checkpoint[data-checkpoint="${id}"]`);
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
