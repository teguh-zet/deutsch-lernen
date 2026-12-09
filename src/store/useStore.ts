/**
 * State aplikasi (zustand) yang disimpan otomatis ke IndexedDB perangkat.
 * Semua progres, kartu SRS, bank kesalahan, jurnal, dan pengaturan ada di sini.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '../services/storage';
import { addDays, today, yesterday } from '../lib/date';
import { newCard, schedule, type CardState, type Grade } from '../lib/srs';
import { DEFAULT_AI_MODEL } from '../services/ai';

export type ThemePref = 'system' | 'light' | 'dark';

export interface Settings {
  dailyXpGoal: number;
  newPerDay: number;
  /** kecepatan TTS normal & pelan */
  rate: number;
  slowRate: number;
  autoSpeak: boolean;
  theme: ThemePref;
  aiKey: string;
  aiModel: string;
  autoSpeakChat: boolean;
  /** Mode kartu pintar: balik kartu (nilai sendiri) atau permainan pilihan ganda */
  cardMode: 'flip' | 'choice';
}

export type MistakeKind = 'kata' | 'gender' | 'plural' | 'grammar' | 'konjugasi';

export interface Mistake {
  key: string;
  kind: MistakeKind;
  /** Soal / pemicu (mis. "Tisch" atau "Ich ___ aus Indonesien.") */
  prompt: string;
  /** Jawaban benar */
  answer: string;
  /** Kalimat lengkap untuk TTS */
  speak?: string;
  note?: string;
  /** Pilihan jawaban (untuk soal pilihan ganda) */
  options?: string[];
  count: number;
  /** berapa kali benar berturut-turut saat diulang di Bank Kesalahan */
  fixed: number;
  last: number;
}

export interface DayLog {
  xp: number;
  newCards: number;
  reviews: number;
}

export interface PersistedState {
  version: number;
  settings: Settings;
  cards: Record<string, CardState>;
  days: Record<string, DayLog>;
  xpTotal: number;
  streak: number;
  bestStreak: number;
  lastActive: string;
  mistakes: Record<string, Mistake>;
  /** nilai terbaik per latihan pelajaran artefak: lessonId → exerciseId → 0..1 */
  lessons: Record<string, Record<string, number>>;
  /** nilai terbaik per modul grammar ringkas: moduleId → 0..1 */
  drills: Record<string, number>;
  checks: Record<string, Record<string, boolean>>;
  lembur: Record<string, boolean>;
  journal: Record<string, string>;
  drafts: Record<string, string>;
}

export interface Actions {
  addXp: (n: number) => void;
  gradeCard: (id: string, grade: Grade) => void;
  resetCards: (ids: string[]) => void;
  recordMistake: (m: Omit<Mistake, 'count' | 'fixed' | 'last'>) => void;
  /** dipanggil saat item bank kesalahan diulang. Item hilang setelah 2× benar berturut-turut. */
  reviewMistake: (key: string, correct: boolean) => void;
  removeMistake: (key: string) => void;
  clearMistakes: () => void;
  recordLesson: (lessonId: string, exId: string, score: number) => void;
  recordDrill: (moduleId: string, score: number) => void;
  toggleCheck: (key: string) => void;
  setLembur: (on: boolean) => void;
  saveJournal: (date: string, text: string) => void;
  saveDraft: (key: string, text: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  exportData: () => PersistedState;
  importData: (data: unknown) => boolean;
  resetAll: () => void;
}

export const DEFAULT_SETTINGS: Settings = {
  dailyXpGoal: 50,
  newPerDay: 10,
  rate: 0.95,
  slowRate: 0.65,
  autoSpeak: true,
  theme: 'system',
  aiKey: '',
  aiModel: DEFAULT_AI_MODEL,
  autoSpeakChat: false,
  cardMode: 'flip',
};

const initial = (): PersistedState => ({
  version: 1,
  settings: { ...DEFAULT_SETTINGS },
  cards: {},
  days: {},
  xpTotal: 0,
  streak: 0,
  bestStreak: 0,
  lastActive: '',
  mistakes: {},
  lessons: {},
  drills: {},
  checks: {},
  lembur: {},
  journal: {},
  drafts: {},
});

const emptyDay = (): DayLog => ({ xp: 0, newCards: 0, reviews: 0 });

/** Pangkas data harian lama (> 120 hari) agar penyimpanan tetap ringan. */
function prune(s: PersistedState): Partial<PersistedState> {
  const cut = addDays(today(), -120);
  const keep = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([k]) => k >= cut));
  return { days: keep(s.days), checks: keep(s.checks), lembur: keep(s.lembur) };
}

export type Store = PersistedState & Actions;

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      /** Tambah XP & perbarui streak (hari aktif = ada aktivitas apa pun). */
      const bump = (s: PersistedState, xp: number, extra?: Partial<DayLog>): Partial<PersistedState> => {
        const d = today();
        const day = { ...emptyDay(), ...s.days[d] };
        day.xp += xp;
        if (extra?.newCards) day.newCards += extra.newCards;
        if (extra?.reviews) day.reviews += extra.reviews;
        let { streak, lastActive, bestStreak } = s;
        if (lastActive !== d) {
          streak = lastActive === yesterday() ? streak + 1 : 1;
          lastActive = d;
          bestStreak = Math.max(bestStreak, streak);
        }
        return { days: { ...s.days, [d]: day }, xpTotal: s.xpTotal + xp, streak, lastActive, bestStreak };
      };

      return {
        ...initial(),

        addXp: (n) => set((s) => bump(s, n)),

        gradeCard: (id, grade) =>
          set((s) => {
            const prev = s.cards[id] ?? newCard();
            const wasNew = prev.phase === 'new';
            const next = schedule(prev, grade);
            const xp = wasNew ? 4 : grade === 1 ? 1 : 2;
            return {
              cards: { ...s.cards, [id]: next },
              ...bump(s, xp, wasNew ? { newCards: 1 } : { reviews: 1 }),
            };
          }),

        resetCards: (ids) =>
          set((s) => {
            const cards = { ...s.cards };
            ids.forEach((id) => delete cards[id]);
            return { cards };
          }),

        recordMistake: (m) =>
          set((s) => {
            const old = s.mistakes[m.key];
            return {
              mistakes: {
                ...s.mistakes,
                [m.key]: { ...m, count: (old?.count ?? 0) + 1, fixed: 0, last: Date.now() },
              },
            };
          }),

        reviewMistake: (key, correct) =>
          set((s) => {
            const m = s.mistakes[key];
            if (!m) return {};
            const mistakes = { ...s.mistakes };
            if (correct && m.fixed + 1 >= 2) delete mistakes[key];
            else mistakes[key] = { ...m, fixed: correct ? m.fixed + 1 : 0, count: correct ? m.count : m.count + 1, last: Date.now() };
            return { mistakes, ...bump(s, correct ? 3 : 1) };
          }),

        removeMistake: (key) =>
          set((s) => {
            const mistakes = { ...s.mistakes };
            delete mistakes[key];
            return { mistakes };
          }),

        clearMistakes: () => set({ mistakes: {} }),

        recordLesson: (lessonId, exId, score) =>
          set((s) => {
            const r = { ...(s.lessons[lessonId] ?? {}) };
            const prev = r[exId] ?? 0;
            r[exId] = Math.max(prev, score);
            const firstPass = prev < 0.8 && score >= 0.8;
            return { lessons: { ...s.lessons, [lessonId]: r }, ...bump(s, Math.round(score * 10) + (firstPass ? 20 : 0)) };
          }),

        recordDrill: (moduleId, score) =>
          set((s) => ({
            drills: { ...s.drills, [moduleId]: Math.max(s.drills[moduleId] ?? 0, score) },
          })),

        toggleCheck: (key) =>
          set((s) => {
            const d = today();
            const c = { ...(s.checks[d] ?? {}) };
            c[key] = !c[key];
            return { checks: { ...s.checks, [d]: c }, ...(c[key] ? bump(s, 5) : {}) };
          }),

        setLembur: (on) =>
          set((s) => {
            const lembur = { ...s.lembur };
            if (on) lembur[today()] = true;
            else delete lembur[today()];
            return { lembur };
          }),

        saveJournal: (date, text) =>
          set((s) => {
            const first = !s.journal[date]?.trim() && text.trim().length > 0;
            const patch: Partial<PersistedState> = { journal: { ...s.journal, [date]: text } };
            if (first && date === today()) Object.assign(patch, bump(s, 10));
            return patch;
          }),

        saveDraft: (key, text) => set((s) => ({ drafts: { ...s.drafts, [key]: text } })),

        updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

        exportData: () => {
          const s = get();
          const out = {} as PersistedState;
          (Object.keys(initial()) as (keyof PersistedState)[]).forEach((k) => {
            (out as unknown as Record<string, unknown>)[k] = s[k];
          });
          // API key tidak ikut diekspor
          out.settings = { ...out.settings, aiKey: '' };
          return out;
        },

        importData: (data) => {
          if (!data || typeof data !== 'object' || !('cards' in data) || !('settings' in data)) return false;
          const d = data as PersistedState;
          const keepKey = get().settings.aiKey;
          set({ ...initial(), ...d, settings: { ...DEFAULT_SETTINGS, ...d.settings, aiKey: keepKey } });
          return true;
        },

        resetAll: () => set(initial()),
      };
    },
    {
      name: 'deutsch-lernen-v1',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: (s) => {
        const out: Record<string, unknown> = {};
        for (const k of Object.keys(initial())) out[k] = s[k as keyof PersistedState];
        return out as unknown as PersistedState;
      },
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<PersistedState>;
        const merged = { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) } } as Store;
        return { ...merged, ...prune(merged) };
      },
    },
  ),
);

/* ---------- selector bantu ---------- */

export const streakNow = (s: Pick<PersistedState, 'streak' | 'lastActive'>) =>
  s.lastActive === today() || s.lastActive === yesterday() ? s.streak : 0;

export const todayLog = (s: Pick<PersistedState, 'days'>): DayLog => ({ ...emptyDay(), ...s.days[today()] });
