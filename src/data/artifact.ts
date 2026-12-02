/**
 * Titik integrasi konten dari prototipe artefak.
 * File JSON di ./artifact/ dibuat oleh `npm run extract:artifact -- artefak.html`.
 * Jika artefak diperbarui, cukup jalankan ulang skrip itu; tidak ada kode yang perlu diubah.
 */
import materialsJson from './artifact/materials.json';
import lessonsJson from './artifact/lessons.json';
import exercisesJson from './artifact/exercises.json';
import quizJson from './artifact/quiz.json';
import conjugationsJson from './artifact/conjugations.json';
import guideJson from './artifact/guide.json';
import type { Exercise, GuideSection, Lesson, Phase, QuizItem } from './types';

export const MATERIALS = materialsJson as Record<string, string>;
export const PHASES = lessonsJson.phases as Phase[];
export const LESSONS = lessonsJson.lessons as Lesson[];
export const EXERCISES = exercisesJson as unknown as Record<string, Exercise>;
export const QUIZ = quizJson as QuizItem[];
export const GUIDE = guideJson as GuideSection[];

/** Konjugasi Präsens: verb → [ich, du, er, wir, ihr, sie, arti] */
export const CONJ_PRONOUNS = conjugationsJson.pronouns as string[];
export const CONJUGATIONS = conjugationsJson.verbs as Record<string, string[]>;
