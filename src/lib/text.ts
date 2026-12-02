/** Normalisasi jawaban: huruf kecil, umlaut ↔ ae/oe/ue, ß ↔ ss, tanda baca & spasi ganda dibuang. */
export const norm = (s: string): string =>
  (s || '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[’'`]/g, '')
    .replace(/[.,!?;:"„“«»()–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Cocokkan input dengan satu atau beberapa jawaban (dipisah "|"). */
export const matches = (input: string, answers: string | string[]): boolean => {
  const list = Array.isArray(answers) ? answers : answers.split('|');
  const n = norm(input);
  return n.length > 0 && list.some((a) => norm(a) === n);
};

export const shuffle = <T,>(arr: readonly T[]): T[] => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

const clean = (q: string) =>
  q.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s*→.*$/, '').replace(/\s+/g, ' ').trim();

/**
 * Bangun kalimat utuh dari soal isian + jawabannya (untuk diputar TTS).
 * "Ich (lernen) ___ Deutsch." + "lerne" → "Ich lerne Deutsch."
 * "(aufstehen) Ich ___ um 6 Uhr ___." + "stehe auf" → "Ich stehe um 6 Uhr auf."
 */
export function fillSentence(q: string, ans: string): string {
  const blanks = (q.match(/___/g) || []).length;
  if (!blanks) {
    if (/^\d+$/.test(q.trim()) || ans.includes(' ') || /[.?!]$/.test(ans)) return ans;
    const c = clean(q);
    return c.split(' ').length === 1 ? `${ans} ${c}` : ans;
  }
  const parts = ans.includes('…')
    ? ans.split('…').map((x) => x.trim())
    : blanks === 2
      ? [ans.split(' ')[0], ans.split(' ').slice(1).join(' ')]
      : [ans];
  let i = 0;
  return clean(q.replace(/___/g, () => parts[i++] ?? ''));
}

/** Pecah kalimat menjadi token untuk Satzbau (tanda baca akhir menempel di kata terakhir). */
export const tokenize = (sentence: string): string[] => sentence.trim().split(/\s+/);

export const wordCount = (t: string) => (t.trim().match(/\S+/g) || []).length;

/** Markdown mini: **tebal** dan *miring* → HTML aman. */
export const miniMd = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
