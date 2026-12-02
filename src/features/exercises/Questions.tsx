import { useMemo, useRef, useState, type FormEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, Feedback, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { UmlautBar } from '../../components/UmlautBar';
import { fillSentence, matches, miniMd, norm, shuffle, tokenize } from '../../lib/text';
import { useStore } from '../../store/useStore';

export interface AnswerResult {
  correct: boolean;
}

/* ---------- Pilihan ganda ---------- */

export function ChoiceQuestion({
  q,
  options,
  answer,
  hint,
  tr,
  onDone,
  shuffleOptions = true,
}: {
  q: string;
  options: string[];
  answer: string;
  hint?: string;
  tr?: string;
  onDone: (r: AnswerResult) => void;
  shuffleOptions?: boolean;
}) {
  const opts = useMemo(() => (shuffleOptions ? shuffle(options) : options), [options, shuffleOptions]);
  const [picked, setPicked] = useState<string | null>(null);
  const say = useSpeak();
  const autoSpeak = useStore((s) => s.settings.autoSpeak);
  const sentence = fillSentence(q, answer);
  const correct = picked === answer;

  const choose = (o: string) => {
    if (picked) return;
    setPicked(o);
    if (autoSpeak) say(sentence);
    onDone({ correct: o === answer });
  };

  return (
    <div>
      <p className="mb-3 text-xl font-semibold leading-snug">{q}</p>
      {tr && <p className="-mt-2 mb-3 text-sm text-mute">{tr}</p>}
      <div className="grid gap-2">
        {opts.map((o) => {
          const state = !picked ? '' : o === answer ? 'ok' : o === picked ? 'no' : 'dim';
          return (
            <button
              key={o}
              onClick={() => choose(o)}
              className={cx(
                'min-h-12 rounded-xl border px-4 text-left text-[17px] font-medium transition',
                state === '' && 'border-line bg-surface active:bg-line/50',
                state === 'ok' && 'border-ok bg-ok/15',
                state === 'no' && 'animate-shake border-bad bg-bad/15',
                state === 'dim' && 'border-line bg-surface opacity-50',
              )}
            >
              {o}
            </button>
          );
        })}
      </div>
      {picked && (
        <Feedback ok={correct}>
          <p className={cx('font-semibold', correct ? 'text-ok' : 'text-bad')}>{correct ? 'Benar!' : `Jawaban: ${answer}`}</p>
          <p className="mt-1 flex items-center gap-1">
            <span className="font-medium">{sentence}</span>
            <SpeakButton text={sentence} withSlow size="sm" />
          </p>
          {hint && <p className="mt-1 text-sm text-mute" dangerouslySetInnerHTML={{ __html: miniMd(hint) }} />}
        </Feedback>
      )}
    </div>
  );
}

/* ---------- Isian (ketik) ---------- */

export function FillQuestion({
  q,
  answer,
  hint,
  tr,
  onDone,
  placeholder = 'Ketik jawaban…',
}: {
  q: string;
  answer: string;
  hint?: string;
  tr?: string;
  onDone: (r: AnswerResult) => void;
  placeholder?: string;
}) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<null | boolean>(null);
  const ref = useRef<HTMLInputElement>(null);
  const say = useSpeak();
  const autoSpeak = useStore((s) => s.settings.autoSpeak);
  const accepted = answer.split('|');
  const sentence = fillSentence(q, accepted[0]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (result !== null || !value.trim()) return;
    const ok = matches(value, accepted);
    setResult(ok);
    if (autoSpeak) say(sentence);
    onDone({ correct: ok });
  };

  return (
    <form onSubmit={submit}>
      <p className="mb-3 text-xl font-semibold leading-snug">{q}</p>
      {tr && <p className="-mt-2 mb-3 text-sm text-mute">{tr}</p>}
      <input
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={result !== null}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        placeholder={placeholder}
        aria-label="Jawaban"
        className={cx(
          'min-h-12 w-full rounded-xl border bg-bg px-3 text-[17px] font-medium outline-none',
          result === null && 'border-line focus:border-ink',
          result === true && 'border-ok bg-ok/10',
          result === false && 'border-bad bg-bad/10',
        )}
      />
      {result === null && (
        <>
          <UmlautBar target={ref} onChange={setValue} compact />
          <Button type="submit" variant="primary" block disabled={!value.trim()}>
            Periksa
          </Button>
        </>
      )}
      {result !== null && (
        <Feedback ok={result}>
          <p className={cx('font-semibold', result ? 'text-ok' : 'text-bad')}>{result ? 'Benar!' : `Jawaban: ${accepted[0]}`}</p>
          <p className="mt-1 flex items-center gap-1">
            <span className="font-medium">{sentence}</span>
            <SpeakButton text={sentence} withSlow size="sm" />
          </p>
          {hint && <p className="mt-1 text-sm text-mute" dangerouslySetInnerHTML={{ __html: miniMd(hint) }} />}
        </Feedback>
      )}
    </form>
  );
}

/* ---------- Penyusun kalimat (Satzbau) ---------- */

export function SentenceBuilder({
  de,
  tr,
  alt = [],
  hint,
  onDone,
}: {
  de: string;
  tr: string;
  alt?: string[];
  hint?: string;
  onDone: (r: AnswerResult) => void;
}) {
  const tokens = useMemo(() => {
    const t = tokenize(de).map((w, i) => ({ id: i, w }));
    // acak sampai urutannya berbeda dari jawaban
    let s = shuffle(t);
    for (let k = 0; k < 5 && s.every((x, i) => x.id === i) && t.length > 1; k++) s = shuffle(t);
    return s;
  }, [de]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<null | boolean>(null);
  const say = useSpeak();
  const autoSpeak = useStore((s) => s.settings.autoSpeak);

  const built = chosen.map((id) => tokens.find((t) => t.id === id)!.w).join(' ');
  const done = chosen.length === tokens.length;

  const check = () => {
    const ok = [de, ...alt].some((a) => norm(a) === norm(built));
    setResult(ok);
    if (autoSpeak) say(de);
    onDone({ correct: ok });
  };

  return (
    <div>
      <p className="mb-1 text-sm text-mute">Susun kalimat:</p>
      <p className="mb-3 text-xl font-semibold leading-snug">{tr}</p>
      <div
        className={cx(
          'mb-3 flex min-h-16 flex-wrap content-start gap-2 rounded-xl border-2 border-dashed p-2',
          result === null ? 'border-line' : result ? 'border-ok bg-ok/10' : 'border-bad bg-bad/10',
        )}
      >
        {chosen.length === 0 && <span className="self-center px-1 text-sm text-mute">Ketuk kata di bawah sesuai urutan…</span>}
        {chosen.map((id) => (
          <button
            key={id}
            disabled={result !== null}
            onClick={() => setChosen((c) => c.filter((x) => x !== id))}
            className="animate-pop min-h-10 rounded-lg bg-ink px-3 text-[16px] font-semibold text-bg"
          >
            {tokens.find((t) => t.id === id)!.w}
          </button>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        {tokens.map((t) => {
          const used = chosen.includes(t.id);
          return (
            <button
              key={t.id}
              disabled={used || result !== null}
              onClick={() => setChosen((c) => [...c, t.id])}
              className={cx(
                'min-h-10 rounded-lg border border-line bg-surface px-3 text-[16px] font-semibold transition',
                used && 'opacity-25',
              )}
            >
              {t.w}
            </button>
          );
        })}
      </div>
      {result === null && (
        <div className="flex gap-2">
          <Button onClick={() => setChosen([])} disabled={!chosen.length} aria-label="Ulangi susunan">
            <RotateCcw size={18} />
          </Button>
          <Button variant="primary" className="flex-1" disabled={!done} onClick={check}>
            Periksa
          </Button>
        </div>
      )}
      {result !== null && (
        <Feedback ok={result}>
          <p className={cx('font-semibold', result ? 'text-ok' : 'text-bad')}>{result ? 'Benar!' : 'Urutan yang benar:'}</p>
          <p className="mt-1 flex items-center gap-1">
            <span className="font-medium">{de}</span>
            <SpeakButton text={de} withSlow size="sm" />
          </p>
          {alt.length > 0 && <p className="mt-1 text-sm text-mute">Juga benar: {alt.join(' / ')}</p>}
          {hint && <p className="mt-1 text-sm text-mute">{hint}</p>}
        </Feedback>
      )}
    </div>
  );
}
