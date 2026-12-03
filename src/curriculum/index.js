import { bossQuestions } from './bosses.js';
import { appliedPractice } from './applied/index.js';
import { createCurriculum } from './model.js';
import { walkthroughs } from './walkthroughs/index.js';

const modules = import.meta.glob('./week[0-9][0-9].js', { eager: true, import: 'default' });
export const curriculum = createCurriculum(Object.values(modules).flat(), bossQuestions, appliedPractice, walkthroughs);
