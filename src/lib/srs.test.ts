import { describe, expect, it } from 'vitest';
import { buildQueue, newCard, schedule, previewLabel } from './srs';
import { DAY, MINUTE } from './date';
import { fillSentence, matches, norm } from './text';

const NOW = new Date(2026, 0, 10, 12, 0, 0).getTime();

describe('srs', () => {
  it('kartu baru: Bagus → langkah 2 (10 menit), Bagus lagi → lulus 1 hari', () => {
    const a = schedule(newCard(NOW), 3, NOW);
    expect(a.phase).toBe('learning');
    expect(a.due - NOW).toBe(10 * MINUTE);
    const b = schedule(a, 3, NOW);
    expect(b.phase).toBe('review');
    expect(b.interval).toBe(1);
    expect(b.due).toBeGreaterThan(NOW);
  });

  it('kartu baru: Mudah → langsung 4 hari', () => {
    const a = schedule(newCard(NOW), 4, NOW);
    expect(a.phase).toBe('review');
    expect(a.interval).toBe(4);
  });

  it('review: Lagi → relearning, lapses bertambah, ease turun', () => {
    const r = { ...newCard(NOW), phase: 'review' as const, interval: 10, ease: 2.5 };
    const a = schedule(r, 1, NOW);
    expect(a.phase).toBe('relearning');
    expect(a.lapses).toBe(1);
    expect(a.ease).toBeCloseTo(2.3);
    expect(a.interval).toBe(5);
  });

  it('review: interval tumbuh dengan ease', () => {
    const r = { ...newCard(NOW), phase: 'review' as const, interval: 10, ease: 2.5 };
    expect(schedule(r, 3, NOW).interval).toBe(25);
    expect(schedule(r, 2, NOW).interval).toBe(12);
    expect(schedule(r, 4, NOW).interval).toBeGreaterThan(25);
  });

  it('label pratinjau', () => {
    expect(previewLabel(newCard(NOW), 1, NOW)).toBe('1 mnt');
    expect(previewLabel(newCard(NOW), 4, NOW)).toBe('4 hari');
  });

  it('antrean: learning & review jatuh tempo lebih dulu, kartu baru dibatasi', () => {
    const cards = {
      a: { ...newCard(NOW), phase: 'review' as const, interval: 3, due: NOW - DAY },
      b: { ...newCard(NOW), phase: 'learning' as const, due: NOW - MINUTE },
      c: { ...newCard(NOW), phase: 'review' as const, interval: 3, due: NOW + DAY },
    };
    const q = buildQueue({ ids: ['a', 'b', 'c', 'x', 'y', 'z'], cards, newLimit: 2, now: NOW });
    expect(q).toEqual(['b', 'a', 'x', 'y']);
  });
});

describe('text', () => {
  it('normalisasi umlaut & ß', () => {
    expect(norm('Straße')).toBe('strasse');
    expect(matches('faehrst', 'fährst')).toBe(true);
    expect(matches('Ich heiße Teguh', 'Ich heiße Teguh.|Mein Name ist Teguh.')).toBe(true);
    expect(matches('', 'x')).toBe(false);
  });

  it('bangun kalimat dari soal isian', () => {
    expect(fillSentence('Ich (lernen) ___ Deutsch.', 'lerne')).toBe('Ich lerne Deutsch.');
    expect(fillSentence('(aufstehen) Ich ___ um 6 Uhr ___.', 'stehe auf')).toBe('Ich stehe um 6 Uhr auf.');
  });
});
