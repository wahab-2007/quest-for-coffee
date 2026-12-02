import assert from 'node:assert/strict';
import test from 'node:test';
import { javaProseRenderer } from '../src/exercises/inline-code.js';

const chip = text => `<code class="java-inline">${text}</code>`;

test('recognises Java declarations, identifiers, method calls and generics in teaching prose', () => {
  const prose = javaProseRenderer('int tickets = 3;');
  assert.equal(prose('Use int tickets = 3; then print tickets.'),
    `Use ${chip('int tickets = 3;')} then print ${chip('tickets')}.`);
  assert.equal(prose('Read x < 5 and call Integer.parseInt("42").'),
    `Read ${chip('x &lt; 5')} and call ${chip('Integer.parseInt(&quot;42&quot;)')}.`);
  assert.equal(prose('Use Map.Entry<String, List<Integer>>.'),
    `Use ${chip('Map.Entry&lt;String, List&lt;Integer&gt;&gt;')}.`);
});

test('keeps ordinary prose and treats inline angle brackets as text', () => {
  const prose = javaProseRenderer();
  assert.equal(prose('Run the program if it is ready.'), 'Run the program if it is ready.');
  assert.equal(prose('Use the if statement.'), `Use the ${chip('if')} statement.`);
  assert.equal(prose('Use && for both conditions.'), `Use ${chip('&amp;&amp;')} for both conditions.`);
  assert.equal(prose('Within the <head> tags, add a <title> element.'),
    `Within the ${chip('&lt;head&gt;')} tags, add a ${chip('&lt;title&gt;')} element.`);
  assert.equal(prose('Compare `left & right`.'), `Compare ${chip('left &amp; right')}.`);
  assert.doesNotMatch(prose('<img src=x onerror=alert(1)>'), /<img\b/);
});
