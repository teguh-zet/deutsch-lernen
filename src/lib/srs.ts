/**
 * Spaced Repetition (varian SM-2 dengan langkah belajar ala Anki).
 * Tombol: 1 = Lagi, 2 = Sulit, 3 = Bagus, 4 = Mudah.
 * Fungsi-fungsinya murni (tanpa efek samping) agar mudah dites dan diganti (mis. ke FSRS).
 */
import { DAY, MINUTE } from './date';

export type Grade = 1 | 2 | 3 | 4;
export type CardPhase = 'new' | 'learning' | 'review' | 'relearning';

export interface CardState {
  phase: CardPhase;
  /** indeks langkah belajar saat phase learning/relearning */
  step: number;
  /** waktu jatuh tempo (ms epoch) */
  due: number;
  /** interval ulasan dalam hari (phase review) */
  interval: number;
  ease: number;
  reps: number;
  lapses: number;
  lastReview?: number;
}

export const LEARNING_STEPS = [1 * MINUTE, 10 * MINUTE];
export const RELEARNING_STEPS = [10 * MINUTE];
export const GRADUATING_INTERVAL = 1;
export const EASY_INTERVAL = 4;
export const START_EASE = 2.5;
export const MIN_EASE = 1.3;
export const MAX_INTERVAL = 365;

export const GRADE_LABELS: Record<Grade, string> = { 1: 'Lagi', 2: 'Sulit', 3: 'Bagus', 4: 'Mudah' };

export const newCard = (now = Date.now()): CardState => ({
  phase: 'new',
  step: 0,
  due: now,
  interval: 0,
  ease: START_EASE,
  reps: 0,
  lapses: 0,
});

const clampInterval = (d: number) => Math.min(MAX_INTERVAL, Math.max(1, Math.round(d)));
/** Jatuh tempo ulasan: dibulatkan ke awal hari (jam 04.00) agar kartu muncul sekali per hari. */
const dueInDays = (now: number, days: number) => {
  const d = new Date(now + days * DAY);
  d.setHours(4, 0, 0, 0);
  return d.getTime();
};

export function schedule(card: CardState, grade: Grade, now = Date.now()): CardState {
  const c: CardState = { ...card, reps: card.reps + 1, lastReview: now };

  if (card.phase === 'new' || card.phase === 'learning') {
    const step = card.phase === 'new' ? 0 : card.step;
    if (grade === 1) return { ...c, phase: 'learning', step: 0, due: now + LEARNING_STEPS[0] };
    if (grade === 2) {
      // tetap di langkah yang sama, jeda sedikit lebih lama
      const cur = LEARNING_STEPS[step];
      const next = LEARNING_STEPS[step + 1] ?? cur * 1.5;
      return { ...c, phase: 'learning', step, due: now + Math.round((cur + next) / 2) };
    }
    if (grade === 3) {
      const nextStep = step + 1;
      if (nextStep < LEARNING_STEPS.length)
        return { ...c, phase: 'learning', step: nextStep, due: now + LEARNING_STEPS[nextStep] };
      return { ...c, phase: 'review', step: 0, interval: GRADUATING_INTERVAL, due: dueInDays(now, GRADUATING_INTERVAL) };
    }
    return { ...c, phase: 'review', step: 0, interval: EASY_INTERVAL, due: dueInDays(now, EASY_INTERVAL) };
  }

  if (card.phase === 'relearning') {
    if (grade === 1) return { ...c, step: 0, due: now + RELEARNING_STEPS[0] };
    if (grade === 2) return { ...c, due: now + RELEARNING_STEPS[0] };
    const interval = grade === 4 ? clampInterval(card.interval * 1.5) : clampInterval(card.interval);
    return { ...c, phase: 'review', step: 0, interval, due: dueInDays(now, interval) };
  }

  // review
  if (grade === 1) {
    return {
      ...c,
      phase: 'relearning',
      step: 0,
      lapses: card.lapses + 1,
      ease: Math.max(MIN_EASE, card.ease - 0.2),
      interval: clampInterval(card.interval * 0.5),
      due: now + RELEARNING_STEPS[0],
    };
  }
  if (grade === 2) {
    const interval = clampInterval(Math.max(card.interval + 1, card.interval * 1.2));
    return { ...c, ease: Math.max(MIN_EASE, card.ease - 0.15), interval, due: dueInDays(now, interval) };
  }
  if (grade === 3) {
    const interval = clampInterval(Math.max(card.interval + 1, card.interval * card.ease));
    return { ...c, interval, due: dueInDays(now, interval) };
  }
  const interval = clampInterval(Math.max(card.interval + 2, card.interval * card.ease * 1.3));
  return { ...c, ease: card.ease + 0.15, interval, due: dueInDays(now, interval) };
}

/** Label perkiraan jeda untuk ditampilkan di bawah tombol. */
export function previewLabel(card: CardState, grade: Grade, now = Date.now()): string {
  const next = schedule(card, grade, now);
  if (next.phase === 'review') return next.interval >= 30 ? `${Math.round(next.interval / 30)} bln` : `${next.interval} hari`;
  const ms = next.due - now;
  if (ms < 60 * MINUTE) return `${Math.max(1, Math.round(ms / MINUTE))} mnt`;
  return `${Math.round(ms / (60 * MINUTE))} jam`;
}

export const isDue = (card: CardState | undefined, now = Date.now()) => !!card && card.phase !== 'new' && card.due <= now;

/** Kartu dianggap "hafal" bila sudah di fase review dengan interval ≥ 21 hari. */
export const isMature = (card: CardState | undefined) => !!card && card.phase === 'review' && card.interval >= 21;

export interface QueueInput {
  ids: string[];
  cards: Record<string, CardState>;
  newLimit: number;
  now?: number;
}

/**
 * Susun antrean sesi: kartu learning yang jatuh tempo → kartu review jatuh tempo → kartu baru (maks newLimit).
 */
export function buildQueue({ ids, cards, newLimit, now = Date.now() }: QueueInput): string[] {
  const learning: string[] = [];
  const review: string[] = [];
  const fresh: string[] = [];
  for (const id of ids) {
    const c = cards[id];
    if (!c || c.phase === 'new') fresh.push(id);
    else if (c.due <= now) (c.phase === 'review' ? review : learning).push(id);
  }
  learning.sort((a, b) => cards[a].due - cards[b].due);
  review.sort((a, b) => cards[a].due - cards[b].due);
  return [...learning, ...review, ...fresh.slice(0, Math.max(0, newLimit))];
}
