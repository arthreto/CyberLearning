import { useSyncExternalStore } from 'react';

/**
 * Progression de l'apprenant, stockée dans le navigateur (localStorage).
 * Aucune donnée n'est envoyée à un serveur.
 */

const KEY = 'cyberlearning.progress.v1';

export interface LessonProgress {
  visitedAt: number;
  completedAt?: number;
  quizBest?: number;
  quizTotal?: number;
  /** Position de lecture, en fraction de la hauteur de la page (0 à 1). */
  scroll?: number;
}

export interface ExamProgress {
  best: number;
  total: number;
  attempts: number;
  passedAt?: number;
  lastAt: number;
}

/** Suivi d'une question pour la révision espacée. */
export interface QuestionStat {
  wrong: number;
  right: number;
  lastAt: number;
  /** Boîte de Leitner : 0 = à revoir vite, 4 = maîtrisée. */
  box: number;
}

export interface LastPosition {
  moduleId: string;
  lessonId?: string;
  kind: 'lesson' | 'exam' | 'module';
  at: number;
}

export interface ProgressState {
  version: 1;
  lessons: Record<string, LessonProgress>;
  exams: Record<string, ExamProgress>;
  questions: Record<string, QuestionStat>;
  last?: LastPosition;
  bookmarks: string[];
  activeDays: string[];
}

const empty = (): ProgressState => ({
  version: 1,
  lessons: {},
  exams: {},
  questions: {},
  bookmarks: [],
  activeDays: [],
});

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return { ...empty(), ...parsed, version: 1 };
  } catch {
    return empty();
  }
}

let state: ProgressState = load();
const listeners = new Set<() => void>();

function commit(next: ProgressState) {
  const today = new Date().toISOString().slice(0, 10);
  if (!next.activeDays.includes(today)) {
    next = { ...next, activeDays: [...next.activeDays, today].slice(-365) };
  }
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* stockage plein ou désactivé : la progression reste en mémoire */
  }
  listeners.forEach((l) => l());
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    state = load();
    listeners.forEach((l) => l());
  }
});

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getProgress() {
  return state;
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getProgress);
}

export const lessonKey = (moduleId: string, lessonId: string) => `${moduleId}/${lessonId}`;

export function visitLesson(moduleId: string, lessonId: string) {
  const k = lessonKey(moduleId, lessonId);
  const prev = state.lessons[k];
  commit({
    ...state,
    lessons: { ...state.lessons, [k]: { ...prev, visitedAt: Date.now() } },
    last: { moduleId, lessonId, kind: 'lesson', at: Date.now() },
  });
}

export function setLast(last: Omit<LastPosition, 'at'>) {
  commit({ ...state, last: { ...last, at: Date.now() } });
}

export function saveScroll(moduleId: string, lessonId: string, scroll: number) {
  const k = lessonKey(moduleId, lessonId);
  const prev = state.lessons[k] ?? { visitedAt: Date.now() };
  if (Math.abs((prev.scroll ?? 0) - scroll) < 0.01) return;
  commit({ ...state, lessons: { ...state.lessons, [k]: { ...prev, scroll } } });
}

export function completeLesson(moduleId: string, lessonId: string, quiz?: { score: number; total: number }) {
  const k = lessonKey(moduleId, lessonId);
  const prev = state.lessons[k] ?? { visitedAt: Date.now() };
  const next: LessonProgress = { ...prev, completedAt: prev.completedAt ?? Date.now() };
  if (quiz) {
    next.quizTotal = quiz.total;
    next.quizBest = Math.max(prev.quizBest ?? 0, quiz.score);
  }
  commit({ ...state, lessons: { ...state.lessons, [k]: next } });
}

export function uncompleteLesson(moduleId: string, lessonId: string) {
  const k = lessonKey(moduleId, lessonId);
  const prev = state.lessons[k];
  if (!prev) return;
  commit({ ...state, lessons: { ...state.lessons, [k]: { ...prev, completedAt: undefined } } });
}

export const PASS_RATIO = 0.8;

export function recordExam(moduleId: string, score: number, total: number) {
  const prev = state.exams[moduleId];
  const passed = score / total >= PASS_RATIO;
  commit({
    ...state,
    exams: {
      ...state.exams,
      [moduleId]: {
        best: Math.max(prev?.best ?? 0, score),
        total,
        attempts: (prev?.attempts ?? 0) + 1,
        passedAt: prev?.passedAt ?? (passed ? Date.now() : undefined),
        lastAt: Date.now(),
      },
    },
    last: { moduleId, kind: 'exam', at: Date.now() },
  });
}

/** Enregistre une réponse : alimente la révision espacée (boîtes de Leitner). */
export function recordAnswer(questionKey: string, correct: boolean) {
  const prev = state.questions[questionKey];
  // Une question juste du premier coup n'entre pas dans la file de révision.
  if (!prev && correct) return;
  const base: QuestionStat = prev ?? { wrong: 0, right: 0, lastAt: 0, box: 0 };
  const next: QuestionStat = correct
    ? { ...base, right: base.right + 1, box: Math.min(4, base.box + 1), lastAt: Date.now() }
    : { ...base, wrong: base.wrong + 1, box: 0, lastAt: Date.now() };
  commit({ ...state, questions: { ...state.questions, [questionKey]: next } });
}

/** Intervalle avant de reproposer une question, selon sa boîte (en heures). */
const BOX_DELAY_H = [0, 12, 48, 24 * 6, Infinity];

export function isDue(stat: QuestionStat, now = Date.now()) {
  return now - stat.lastAt >= BOX_DELAY_H[stat.box] * 3600_000;
}

export function toggleBookmark(id: string) {
  const has = state.bookmarks.includes(id);
  commit({
    ...state,
    bookmarks: has ? state.bookmarks.filter((b) => b !== id) : [...state.bookmarks, id],
  });
}

export function exportProgress(): string {
  return JSON.stringify(state, null, 2);
}

export function importProgress(json: string) {
  const parsed = JSON.parse(json) as ProgressState;
  if (parsed.version !== 1 || typeof parsed.lessons !== 'object') {
    throw new Error('Fichier de progression invalide.');
  }
  commit({ ...empty(), ...parsed });
}

export function resetProgress() {
  commit(empty());
}

/** Nombre de jours d'activité consécutifs jusqu'à aujourd'hui (ou hier). */
export function streak(days: string[]): number {
  const set = new Set(days);
  let n = 0;
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (set.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
