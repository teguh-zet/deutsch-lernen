import { Fragment } from 'react';
import { cx } from './ui';

const bare = (w: string) => w.toLowerCase().replace(/[.,!?;:"„“«»()]/g, '');

/** Tebalkan kata-kata tertentu di dalam kalimat (dibandingkan tanpa tanda baca & huruf besar). */
export function Highlight({ text, words, className }: { text: string; words: string[]; className?: string }) {
  const targets = new Set(words.map(bare));
  const used = new Set<string>();
  const tokens = text.split(/(\s+)/);
  return (
    <span>
      {tokens.map((t, i) => {
        const b = bare(t);
        if (targets.has(b) && !used.has(b)) {
          used.add(b);
          return (
            <mark key={i} className={cx('rounded bg-transparent font-extrabold text-der underline decoration-2 underline-offset-4', className)}>
              {t}
            </mark>
          );
        }
        return <Fragment key={i}>{t}</Fragment>;
      })}
    </span>
  );
}

/** "ich" → "bentuk untuk ich"; keterangan lain (bentuk dasar, Partizip II, perintah) apa adanya. */
export const formNoteText = (note: string) => (/^(ich|du|er|es|sie|wir|ihr|Sie)\b/.test(note) ? `bentuk untuk ${note}` : note);
