import { EXERCISES, LESSONS, PHASES } from '../data/artifact';
import type { Lesson } from '../data/types';

type LessonScores = Record<string, Record<string, number>>;

/** Status pelajaran (logika sama dengan prototipe): lulus bila rata-rata latihan bernilai ≥ 80%. */
export function lessonStat(l: Lesson, scores: LessonScores) {
  const r = scores[l.id] ?? {};
  const graded = l.exercises.filter((x) => EXERCISES[x] && EXERCISES[x].type !== 'write');
  const sc = graded.map((x) => r[x]);
  const tried = sc.every((v) => typeof v === 'number');
  const any = sc.some((v) => typeof v === 'number');
  const avg = graded.length ? sc.reduce<number>((a, b) => a + (b ?? 0), 0) / graded.length : 0;
  return { tried, any, avg, done: tried && avg >= 0.8 };
}

export const nextLesson = (scores: LessonScores) => LESSONS.find((l) => !lessonStat(l, scores).done);

export function phaseStat(phaseId: string, scores: LessonScores) {
  const ls = LESSONS.filter((l) => l.phase === phaseId);
  return { done: ls.filter((l) => lessonStat(l, scores).done).length, total: ls.length };
}

export const doneLessons = (scores: LessonScores) => LESSONS.filter((l) => lessonStat(l, scores).done).length;

/** Level target untuk AI (contoh/koreksi) berdasarkan pelajaran berikutnya. */
export function currentLevel(scores: LessonScores): string {
  const n = nextLesson(scores);
  if (!n) return 'B2';
  return n.phase === 'F' ? 'A1' : n.phase;
}

export const phaseName = (id: string) => PHASES.find((p) => p.id === id)?.name ?? id;
