import { NOUNS } from './nouns';
import { VERBS } from './verbs';
import { PHRASES } from './phrases';
import type { Noun, Phrase, Verb } from './types';

export { NOUNS, VERBS, PHRASES };

export type VocabItem = { type: 'noun'; item: Noun } | { type: 'verb'; item: Verb } | { type: 'phrase'; item: Phrase };

const MAP = new Map<string, VocabItem>();
NOUNS.forEach((n) => MAP.set(n.id, { type: 'noun', item: n }));
VERBS.forEach((v) => MAP.set(v.id, { type: 'verb', item: v }));
PHRASES.forEach((p) => MAP.set(p.id, { type: 'phrase', item: p }));

export const lookup = (id: string) => MAP.get(id);

export const DECKS = {
  noun: NOUNS.map((n) => n.id),
  verb: VERBS.map((v) => v.id),
  phrase: PHRASES.map((p) => p.id),
  all: [] as string[],
};
// Dek campuran: selang-seling agar sesi tidak monoton
{
  const lists = [DECKS.noun, DECKS.verb, DECKS.phrase];
  const max = Math.max(...lists.map((l) => l.length));
  for (let i = 0; i < max; i++) lists.forEach((l) => l[i] && DECKS.all.push(l[i]));
}

export const DECK_LABEL: Record<keyof typeof DECKS, string> = {
  all: 'Campuran',
  noun: 'Kata benda',
  verb: 'Kata kerja',
  phrase: 'Frasa',
};

/** Teks Jerman sebuah kartu (dengan artikel untuk kata benda). */
export const germanOf = (v: VocabItem) => (v.type === 'noun' ? `${v.item.article} ${v.item.word}` : v.type === 'verb' ? v.item.word : v.item.de);
export const meaningOf = (v: VocabItem) => v.item.meaning;
