import { useMemo, useState } from 'react';
import { QUIZ } from '../../data/artifact';
import type { DrillItem } from '../../data/types';
import { Chip, ScreenHeader } from '../../components/ui';
import { shuffle } from '../../lib/text';
import { DrillRunner } from '../exercises/DrillRunner';

const LEVELS = ['Semua', 'A1', 'A2', 'B1', 'B2'];

/** Kuis grammar dari prototipe (pilihan pertama = jawaban benar). */
export function QuizScreen() {
  const [level, setLevel] = useState('Semua');
  const [seed, setSeed] = useState(0);
  const items = useMemo<DrillItem[]>(
    () =>
      shuffle(QUIZ.filter((q) => level === 'Semua' || q.level === level)).map((q) => ({
        kind: 'choice',
        q: q.q,
        answer: q.options[0],
        options: q.options,
        hint: q.explain,
        tr: `Level ${q.level}`,
      })),
    // seed memicu pengacakan ulang
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [level, seed],
  );
  return (
    <div>
      <ScreenHeader title="Kuis grammar" subtitle={`${items.length} soal`} />
      <div className="mb-3 flex gap-1.5 overflow-x-auto">
        {LEVELS.map((l) => (
          <Chip
            key={l}
            active={l === level}
            onClick={() => {
              setLevel(l);
              setSeed((s) => s + 1);
            }}
          >
            {l}
          </Chip>
        ))}
      </div>
      <DrillRunner key={`${level}-${seed}`} items={items} scope="quiz" title="Kuis" />
    </div>
  );
}
