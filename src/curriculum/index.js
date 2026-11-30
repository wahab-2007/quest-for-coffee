import { bossQuestions } from './bosses.js';
import { createCurriculum } from './model.js';

const modules = import.meta.glob('./week[0-9][0-9].js', { eager: true, import: 'default' });
export const curriculum = createCurriculum(Object.values(modules).flat(), bossQuestions);
