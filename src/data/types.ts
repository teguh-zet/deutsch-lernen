export type Article = 'der' | 'die' | 'das';

export interface Example {
  de: string;
  id: string;
}

export interface Noun {
  id: string;
  article: Article;
  word: string;
  /** Bentuk jamak lengkap dengan artikel, atau null bila tidak lazim dipakai. */
  plural: string | null;
  meaning: string;
  topic: string;
  example: Example;
}

export interface Verb {
  id: string;
  word: string;
  /** Awalan kata kerja terpisah (auf-, an-, …) */
  prefix?: string;
  meaning: string;
  /** Bentuk Perfekt orang ke-3: "hat gemacht" / "ist gegangen" */
  perfekt: string;
  example: Example;
  /** Bentuk kata kerja yang muncul di contoh (mis. ["bin"] atau ["stehe", "auf"]) + keterangannya (mis. "ich") */
  form: { words: string[]; note: string };
}

export interface Phrase {
  id: string;
  de: string;
  meaning: string;
  note?: string;
  category: string;
}

export interface PhraseCategory {
  id: string;
  title: string;
  description: string;
  phrases: Phrase[];
}

/* ---------- konten dari artefak ---------- */

export interface Phase {
  id: string;
  name: string;
  time: string;
  target: string;
}

export interface Lesson {
  id: string;
  phase: string;
  title: string;
  materials: string[];
  exercises: string[];
}

export type Exercise =
  | { t: string; type: 'fill'; note?: string; items: [string, string][] }
  | { t: string; type: 'choice'; note?: string; opts: string[]; items: ([string, string] | [string, string, string[]])[] }
  | { t: string; type: 'self'; note?: string; items: [string, string][] }
  | { t: string; type: 'write'; note?: string; lvl: string; task: string; ex: string };

export interface QuizItem {
  level: string;
  q: string;
  /** Pilihan pertama selalu jawaban yang benar */
  options: string[];
  explain: string;
}

export interface GuideSection {
  id: string;
  title: string;
  html: string;
}

/* ---------- modul grammar ringkas ---------- */

export type DrillItem =
  | { kind: 'choice'; q: string; answer: string; options: string[]; hint?: string; tr?: string }
  | { kind: 'fill'; q: string; answer: string; hint?: string; tr?: string }
  | { kind: 'build'; de: string; tr: string; alt?: string[]; hint?: string };

export interface GrammarModule {
  id: string;
  title: string;
  subtitle: string;
  level: 'A1' | 'A2';
  /** Penjelasan ringkas (poin-poin, boleh berisi **tebal**) */
  points: string[];
  table?: { head: string[]; rows: string[][] };
  examples: Example[];
  items: DrillItem[];
}
