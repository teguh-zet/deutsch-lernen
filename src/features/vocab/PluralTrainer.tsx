import { useMemo, useRef, useState, type FormEvent } from 'react';
import { NOUNS } from '../../data';
import { ArticleWord, Button, Card, Feedback, ScreenHeader, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { UmlautBar } from '../../components/UmlautBar';
import { matches, pick } from '../../lib/text';
import { useStore } from '../../store/useStore';

const WITH_PLURAL = NOUNS.filter((n) => n.plural);

/** Tulis bentuk jamak (artikel jamak selalu "die"). */
export function PluralTrainer() {
  const [n, setN] = useState(() => pick(WITH_PLURAL));
  const [value, setValue] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const ref = useRef<HTMLInputElement>(null);
  const say = useSpeak();
  const addXp = useStore((s) => s.addXp);
  const recordMistake = useStore((s) => s.recordMistake);

  const plural = n.plural!;
  const bare = plural.replace(/^die\s+/, '');
  const accepted = useMemo(() => [plural, bare], [plural, bare]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (result !== null) {
      setN(pick(WITH_PLURAL));
      setValue('');
      setResult(null);
      requestAnimationFrame(() => ref.current?.focus());
      return;
    }
    if (!value.trim()) return;
    const ok = matches(value, accepted);
    setResult(ok);
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
    say(plural);
    if (ok) addXp(3);
    else {
      addXp(1);
      recordMistake({
        key: `plural:${n.word}`,
        kind: 'plural',
        prompt: `${n.article} ${n.word} → jamak?`,
        answer: plural,
        speak: `${n.article} ${n.word}, ${plural}`,
        note: n.meaning,
      });
    }
  };

  return (
    <div>
      <ScreenHeader title="Latihan plural" subtitle="Tulis bentuk jamaknya" right={<span className="text-sm text-mute">{score.ok}/{score.total}</span>} />
      <Card className="relative text-center">
        <SpeakButton text={`${n.article} ${n.word}`} className="absolute right-1 top-1" />
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">Singular</p>
        <ArticleWord article={n.article} word={n.word} className="font-display text-[clamp(28px,8vw,40px)]" />
        <p className="text-mute">{n.meaning}</p>
      </Card>
      <form onSubmit={submit}>
        <label className="mb-1 block text-sm text-mute">Jamak (boleh tanpa "die"):</label>
        <div className="flex items-center gap-2">
          <span className="font-display text-xl font-extrabold text-die">die</span>
          <input
            ref={ref}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={result !== null}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            placeholder="Tische"
            className={cx(
              'min-h-12 flex-1 rounded-xl border bg-bg px-3 text-[17px] font-medium outline-none',
              result === null ? 'border-line focus:border-ink' : result ? 'border-ok bg-ok/10' : 'border-bad bg-bad/10',
            )}
          />
        </div>
        {result === null && <UmlautBar target={ref} onChange={setValue} />}
        {result !== null && (
          <Feedback ok={result}>
            <p className={cx('font-semibold', result ? 'text-ok' : 'text-bad')}>{result ? 'Benar!' : 'Belum tepat'}</p>
            <p className="flex items-center gap-1">
              {n.article} {n.word} → <b>{plural}</b>
              <SpeakButton text={plural} size="sm" withSlow />
            </p>
            <p className="mt-1 text-sm text-mute">
              Pola umum: -e/¨-e (der Tisch → Tische), -er/¨-er (das Kind → Kinder), -(e)n (die Frau → Frauen), -s (das Auto → Autos), tanpa akhiran
              untuk -er/-el/-chen.
            </p>
          </Feedback>
        )}
        <Button type="submit" variant="primary" block className="mt-3" disabled={result === null && !value.trim()}>
          {result === null ? 'Periksa' : 'Kata berikutnya'}
        </Button>
      </form>
    </div>
  );
}
