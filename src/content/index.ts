import type { Block, Category, Lesson, Module, Question, Vuln } from './types';

const files = import.meta.glob<{ default: Module }>('./modules/*.ts', { eager: true });

export const modules: Module[] = Object.values(files)
  .map((f) => f.default)
  .sort((a, b) => a.order - b.order);

const byId = new Map(modules.map((m) => [m.id, m]));

export const getModule = (id: string) => byId.get(id);

export const getLesson = (moduleId: string, lessonId: string): Lesson | undefined =>
  byId.get(moduleId)?.lessons.find((l) => l.id === lessonId);

export const categories: Category[] = [
  'Fondamentaux',
  'Infrastructure',
  'Applications',
  'Systèmes embarqués',
  'Offensif',
  'Défensif',
  'Gouvernance',
];

export interface VulnEntry {
  vuln: Vuln;
  module: Module;
  lesson: Lesson;
}

export const vulns: VulnEntry[] = modules.flatMap((module) =>
  module.lessons.flatMap((lesson) =>
    lesson.blocks
      .filter((b): b is Extract<Block, { type: 'vuln' }> => b.type === 'vuln')
      .map((b) => ({ vuln: b.vuln, module, lesson })),
  ),
);

export const getVuln = (id: string) => vulns.find((v) => v.vuln.id === id);

export interface TermEntry {
  term: string;
  def: string;
  module: Module;
  lesson: Lesson;
}

const termMap = new Map<string, TermEntry>();
for (const module of modules) {
  for (const lesson of module.lessons) {
    for (const b of lesson.blocks) {
      if (b.type !== 'terms') continue;
      for (const t of b.items) {
        const k = t.term.toLowerCase();
        if (!termMap.has(k)) termMap.set(k, { ...t, module, lesson });
      }
    }
  }
}

export const glossary: TermEntry[] = [...termMap.values()].sort((a, b) =>
  a.term.localeCompare(b.term, 'fr', { sensitivity: 'base' }),
);

/** Toutes les questions du site, identifiées par une clé stable (utilisée pour la révision). */
export interface QuestionRef {
  key: string;
  question: Question;
  module: Module;
  lesson?: Lesson;
  source: 'quiz' | 'exam' | 'check';
}

export const questionIndex = new Map<string, QuestionRef>();
for (const module of modules) {
  for (const lesson of module.lessons) {
    lesson.quiz.forEach((question, i) => {
      const key = `${module.id}/${lesson.id}/quiz/${i}`;
      questionIndex.set(key, { key, question, module, lesson, source: 'quiz' });
    });
    lesson.blocks.forEach((b, i) => {
      if (b.type !== 'check') return;
      const key = `${module.id}/${lesson.id}/check/${i}`;
      questionIndex.set(key, { key, question: b.question, module, lesson, source: 'check' });
    });
  }
  module.exam.forEach((question, i) => {
    const key = `${module.id}/exam/${i}`;
    questionIndex.set(key, { key, question, module, source: 'exam' });
  });
}

export const totalLessons = modules.reduce((n, m) => n + m.lessons.length, 0);
export const totalMinutes = modules.reduce(
  (n, m) => n + m.lessons.reduce((s, l) => s + l.minutes, 0),
  0,
);

/** Texte brut d'un bloc, pour la recherche. */
export function blockText(b: Block): string {
  switch (b.type) {
    case 'p':
    case 'h':
      return b.text;
    case 'list':
      return b.items.join(' ');
    case 'callout':
      return `${b.title} ${b.text}`;
    case 'terms':
      return b.items.map((t) => `${t.term} ${t.def}`).join(' ');
    case 'table':
      return [...b.head, ...b.rows.flat()].join(' ');
    case 'steps':
      return `${b.title} ${b.items.map((s) => `${s.title} ${s.text}`).join(' ')}`;
    case 'vuln':
      return `${b.vuln.name} ${b.vuln.summary}`;
    case 'code':
      return b.caption ?? '';
    default:
      return '';
  }
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
