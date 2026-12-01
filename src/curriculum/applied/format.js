export function caseStudy(detail, prompt, hint, correct, wrongA, wrongB) {
  return { detail, scenario: {
    type: 'scenario', prompt, hint, answer: 0,
    explanation: correct[1],
    options: [correct[0], wrongA[0], wrongB[0]],
    feedback: ['', wrongA[1], wrongB[1]],
  } };
}

export function predict(prompt, code, answer, hint, explanation) {
  return { type: 'output', prompt, code, answer, hint, explanation };
}

export function withPractice(week, cases, outputQuestions) {
  return Object.fromEntries(cases.map(({ detail, scenario }, index) => {
    const position = index + 1;
    const id = `w${week}-${String(position).padStart(2, '0')}`;
    const shift = (index + Math.floor(index / 3) + week) % scenario.options.length;
    const order = scenario.options.map((_, option) => (option + shift) % scenario.options.length);
    const output = outputQuestions[position];
    return [id, {
      detail,
      exercises: [{
        ...scenario,
        id: id + '-applied',
        answer: order.indexOf(scenario.answer),
        options: order.map(option => scenario.options[option]),
        feedback: order.map(option => scenario.feedback[option]),
      }, ...(output ? [{ ...output, id: id + '-trace' }] : [])],
    }];
  }));
}
