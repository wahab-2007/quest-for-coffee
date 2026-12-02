import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

export async function runExerciseBrowserChecks(browser, url) {
  const directory = new URL('__exercise-fixture/', url);
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  const fixtureFiles = new Set([
    'exercises/index.js', 'exercises/code.js', 'exercises/grading.js',
    'exercises/inline-code.js', 'exercises/exercises.css', 'ui/shell.js',
  ]);
  page.on('pageerror', error => errors.push(error.message));

  try {
    await page.route(directory.href + '**', async route => {
      const file = new URL(route.request().url()).pathname.slice(directory.pathname.length);
      if (file === 'index.html') {
        await route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Exercise fixture</title><link rel="stylesheet" href="exercises/exercises.css"><div id="target"></div>',
        });
      } else if (fixtureFiles.has(file)) {
        const body = await readFile(new URL(`../src/${file}`, import.meta.url));
        await route.fulfill({ contentType: file.endsWith('.css') ? 'text/css' : 'text/javascript', body });
      } else {
        await route.abort();
      }
    });
    await page.goto(new URL('index.html', directory).href);
    await page.evaluate(async moduleUrl => {
      const { mountExercise } = await import(moduleUrl);
      window.mountFixture = ({ exam, showHint, initialAnswer, ...exercise }) => {
        window.fixture?.destroy();
        window.fixture = mountExercise(document.querySelector('#target'), {
          id: 'fixture-question',
          prompt: 'Try it',
          explanation: 'The detailed feedback.',
          hint: 'Start with the declared type.',
          ...exercise,
        }, { exam, showHint, initialAnswer });
      };
    }, new URL('exercises/index.js', directory).href);

    const mount = exercise => page.evaluate(exercise => window.mountFixture(exercise), exercise);
    const grade = () => page.evaluate(() => window.fixture.grade().correct);
    const ready = () => page.evaluate(() => window.fixture.canSubmit());
    const action = name => page.getByRole('button', { name, exact: true });
    const choose = label => page.getByText(label, { exact: true }).click();

    for (const type of ['single', 'bug', 'diagram', 'trace', 'scenario', 'mixed']) {
      await mount({
        type,
        showHint: false,
        options: ['First', 'Second'],
        answer: 1,
        feedback: ['Wrong choice reason', 'Correct choice reason'],
        diagram: type === 'diagram' ? 'a ──► Box' : undefined,
        steps: type === 'trace' ? [
          { label: 'Initial', state: { i: 0 } },
          { label: 'After loop', state: { i: 3 }, output: '3' },
        ] : undefined,
      });
      if (type === 'trace') {
        await action('Next step →').press('Space');
        assert.ok(await page.getByText('After loop').isVisible());
        assert.ok(await action('← Previous step').evaluate(button => button === document.activeElement));
      }
      await choose('First');
      await action('Check answer').click();
      assert.ok(await page.getByText('First · Wrong choice reason').isVisible());
      assert.equal(await page.getByText('The detailed feedback.').count(), 0);
      await choose('Second');
      await action('Check answer').click();
      assert.equal(await grade(), true, type);
    }

    await mount({ type: 'blank', code: '____ class Box { ____ int width; }', answer: ['public', 'private'] });
    await page.getByRole('textbox', { name: 'Blank 1' }).fill('public');
    await page.getByRole('textbox', { name: 'Blank 2' }).fill('private');
    assert.equal(await grade(), true);

    await mount({ type: 'order', options: ['a();', 'b();', 'c();'], answer: [1, 0, 2] });
    await action('Move line 1 down').press('Space');
    assert.equal(await grade(), true);
    await page.locator('.q-order-line').nth(0).dragTo(page.locator('.q-order-line').nth(2));
    assert.equal(await grade(), false);

    await mount({ type: 'construct', options: ['return', '42', ';'], answer: [0, 1, 2] });
    await action('Add return').click();
    await action('Add 42').click();
    await action('Add ;').click();
    assert.equal(await grade(), true);
    await action('Remove 42').click();
    assert.equal(await grade(), false);

    await mount({ type: 'output', code: 'int i = 2;', answer: '', exam: true });
    assert.equal(await ready(), false);
    assert.equal(await grade(), false);
    assert.equal(await action('Check answer').count(), 0);
    await action('No output').click();
    assert.equal(await ready(), true);
    assert.equal(await grade(), true);

    await mount({ type: 'output', code: 'System.out.println("A\\nB");', answer: 'A\nB' });
    await page.getByRole('textbox', { name: 'Exact program output' }).fill('A\nB\n');
    assert.equal(await grade(), true);

    await mount({ type: 'fix', code: 'return 0;', answer: 'return 42;' });
    const editor = page.getByRole('textbox', { name: 'Edit Java code' });
    await editor.fill('return 1;');
    await action('Check answer').click();
    assert.equal(await editor.getAttribute('aria-invalid'), 'true');
    await editor.fill('return 42;');
    await action('Check answer').click();
    assert.equal(await grade(), true);
    assert.equal(await editor.getAttribute('aria-invalid'), null);
    assert.equal(await page.locator('.q-editor-surface .q-token-number').textContent(), '42');
    await editor.fill('return "<b>text</b>";');
    assert.equal(await page.locator('.q-editor-surface b').count(), 0);

    await mount({ type: 'match', options: ['Static', 'Instance'], pairs: ['Object', 'Class'], answer: [1, 0] });
    await page.getByRole('combobox', { name: 'Static' }).selectOption('1');
    await page.getByRole('combobox', { name: 'Instance' }).selectOption('0');
    assert.equal(await grade(), true);

    await mount({ type: 'truefalse', answer: false });
    await choose('False');
    assert.equal(await grade(), true);

    await mount({ type: 'multi', options: ['A', 'B', 'C'], answer: [0, 2] });
    await choose('A');
    assert.equal(await grade(), false);
    await choose('C');
    assert.equal(await grade(), true);

    assert.deepEqual(errors, []);
    console.log('PASS: Chromium interactions for all 14 exercise types, feedback, and exam readiness.');
  } finally {
    await page.close();
  }
}
