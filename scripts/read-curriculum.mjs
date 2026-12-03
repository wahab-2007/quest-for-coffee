import { readdir } from 'node:fs/promises';
import { bossQuestions } from '../src/curriculum/bosses.js';
import { appliedPractice } from '../src/curriculum/applied/index.js';
import { createCurriculum } from '../src/curriculum/model.js';
import { walkthroughs } from '../src/curriculum/walkthroughs/index.js';

export async function readCurriculum() {
  const directory = new URL('../src/curriculum/', import.meta.url);
  const files = (await readdir(directory)).filter(name => /^week\d\d\.js$/.test(name)).sort();
  const modules = await Promise.all(files.map(name => import(new URL(name, directory))));
  return createCurriculum(modules.flatMap(item => item.default), bossQuestions, appliedPractice, walkthroughs);
}
