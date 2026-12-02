import { useState } from 'react';
import { Trophy } from 'lucide-react';
import type { DrillItem } from '../../data/types';
import { Button, Card, ProgressBar } from '../../components/ui';
import { fillSentence } from '../../lib/text';
import { useStore, type MistakeKind } from '../../store/useStore';
import { ChoiceQuestion, FillQuestion, SentenceBuilder } from './Questions';

/** Kunci unik bank kesalahan untuk satu soal drill. */
export const drillKey = (scope: string, item: DrillItem) =>
  `${scope}:${item.kind === 'build' ? item.de : item.q}`;

/**
 * Menjalankan serangkaian soal satu per satu, menghitung skor,
 * memberi XP, dan mencatat jawaban salah ke Bank Kesalahan.
 */
export function DrillRunner({
  items,
  scope,
  kind = 'grammar',
  onFinish,
  title,
}: {
  items: DrillItem[];
  scope: string;
  kind?: MistakeKind;
  onFinish?: (score: number) => void;
  title?: string;
}) {
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [right, setRight] = useState(0);
  const [round, setRound] = useState(0);
  const addXp = useStore((s) => s.addXp);
  const recordMistake = useStore((s) => s.recordMistake);

  const finished = i >= items.length;
  const item = items[i];

  const handle = (correct: boolean) => {
    setAnswered(true);
    if (correct) {
      setRight((r) => r + 1);
      addXp(3);
    } else {
      addXp(1);
      recordMistake(
        item.kind === 'build'
          ? { key: drillKey(scope, item), kind, prompt: item.tr, answer: item.de, speak: item.de, note: 'Susun kalimat' }
          : {
              key: drillKey(scope, item),
              kind,
              prompt: item.q,
              answer: item.answer.split('|')[0],
              speak: fillSentence(item.q, item.answer.split('|')[0]),
              note: item.hint,
              options: item.kind === 'choice' ? item.options : undefined,
            },
      );
    }
  };

  const next = () => {
    const n = i + 1;
    setI(n);
    setAnswered(false);
    if (n >= items.length) onFinish?.((right) / items.length);
  };

  if (finished) {
    const pct = Math.round((right / items.length) * 100);
    return (
      <Card className="text-center">
        <Trophy className="mx-auto mb-2 text-gold" size={40} />
        <p className="font-display text-2xl font-extrabold">{pct}%</p>
        <p className="text-mute">
          Benar {right} dari {items.length}. {pct >= 80 ? 'Mantap!' : 'Soal yang salah masuk ke Bank Kesalahan.'}
        </p>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => {
            setI(0);
            setRight(0);
            setAnswered(false);
            setRound((r) => r + 1);
          }}
        >
          Ulangi latihan
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between text-sm text-mute">
        <span>{title ?? 'Latihan'}</span>
        <span>
          {i + 1}/{items.length} · {right} benar
        </span>
      </div>
      <ProgressBar value={i / items.length} className="mb-4" />
      <div key={`${round}-${i}`}>
        {item.kind === 'choice' && (
          <ChoiceQuestion q={item.q} options={item.options} answer={item.answer} hint={item.hint} tr={item.tr} onDone={(r) => handle(r.correct)} />
        )}
        {item.kind === 'fill' && <FillQuestion q={item.q} answer={item.answer} hint={item.hint} tr={item.tr} onDone={(r) => handle(r.correct)} />}
        {item.kind === 'build' && <SentenceBuilder de={item.de} tr={item.tr} alt={item.alt} hint={item.hint} onDone={(r) => handle(r.correct)} />}
      </div>
      {answered && (
        <Button variant="primary" block className="mt-3" onClick={next}>
          {i + 1 < items.length ? 'Lanjut' : 'Lihat hasil'}
        </Button>
      )}
    </Card>
  );
}
