import { modules } from '../content';
import type { Module } from '../content/types';
import { isDue, lessonKey, type ProgressState } from './progress';

export interface ModuleStats {
  done: number;
  total: number;
  ratio: number;
  started: boolean;
  examPassed: boolean;
  completed: boolean;
  /** Première leçon non terminée (ou la dernière si tout est fini). */
  nextLessonId: string;
}

export function moduleStats(m: Module, p: ProgressState): ModuleStats {
  const done = m.lessons.filter((l) => p.lessons[lessonKey(m.id, l.id)]?.completedAt).length;
  const started = m.lessons.some((l) => p.lessons[lessonKey(m.id, l.id)]);
  const exam = p.exams[m.id];
  const examPassed = Boolean(exam?.passedAt);
  const next = m.lessons.find((l) => !p.lessons[lessonKey(m.id, l.id)]?.completedAt) ?? m.lessons[m.lessons.length - 1];
  return {
    done,
    total: m.lessons.length,
    ratio: m.lessons.length ? done / m.lessons.length : 0,
    started,
    examPassed,
    completed: done === m.lessons.length && examPassed,
    nextLessonId: next.id,
  };
}

export function globalStats(p: ProgressState) {
  const per = modules.map((m) => moduleStats(m, p));
  const lessonsDone = per.reduce((n, s) => n + s.done, 0);
  const lessonsTotal = per.reduce((n, s) => n + s.total, 0);
  const examsPassed = per.filter((s) => s.examPassed).length;
  const dueQuestions = Object.entries(p.questions).filter(([, s]) => s.box < 4 && isDue(s)).length;
  const toReview = Object.values(p.questions).filter((s) => s.box < 4).length;
  return { lessonsDone, lessonsTotal, examsPassed, dueQuestions, toReview, modulesCompleted: per.filter((s) => s.completed).length };
}

export const relTime = (ts: number) => {
  const d = Date.now() - ts;
  const min = Math.round(d / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const j = Math.round(h / 24);
  if (j === 1) return 'hier';
  if (j < 30) return `il y a ${j} jours`;
  return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};
