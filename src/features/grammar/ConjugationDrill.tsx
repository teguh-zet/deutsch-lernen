import { useRef, useState, type FormEvent } from 'react';
import { CONJUGATIONS, CONJ_PRONOUNS } from '../../data/artifact';
import { Button, Card, ScreenHeader, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { UmlautBar } from '../../components/UmlautBar';
import { matches, pick } from '../../lib/text';
import { useStore } from '../../store/useStore';

const VERBS = Object.keys(CONJUGATIONS);
const subj = (i: number) => CONJ_PRONOUNS[i].split(' ')[0];

/** Drill konjugasi Präsens (data dari prototipe). */
export function ConjugationDrill() {
  const [verb, setVerb] = useState(() => pick(VERBS));
  const [p, setP] = useState(() => Math.floor(Math.random() * 6));
  const [value, setValue] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [score, setScore] = useState({ ok: 0, n: 0 });
  const ref = useRef<HTMLInputElement>(null);
  const say = useSpeak();
  const addXp = useStore((s) => s.addXp);
  const recordMistake = useStore((s) => s.recordMistake);
  const forms = CONJUGATIONS[verb];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (result !== null) {
      setVerb(pick(VERBS));
      setP(Math.floor(Math.random() * 6));
      setValue('');
      setResult(null);
      requestAnimationFrame(() => ref.current?.focus());
      return;
    }
    if (!value.trim()) return;
    // terima juga bila pengguna menulis dengan kata gantinya ("ich bin")
    const ok = matches(value, [forms[p], `${subj(p)} ${forms[p]}`]);
    setResult(ok);
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }));
    say(`${subj(p)} ${forms[p]}`);
    if (ok) addXp(3);
    else {
      addXp(1);
      recordMistake({
        key: `konj:${verb}:${p}`,
        kind: 'konjugasi',
        prompt: `${CONJ_PRONOUNS[p]} … (${verb})`,
        answer: forms[p],
        speak: `${subj(p)} ${forms[p]}`,
        note: `arti: ${forms[6]}`,
      });
    }
  };

  return (
    <div>
      <ScreenHeader title="Konjugasi" subtitle="Präsens · ketik bentuk yang benar" right={<span className="text-sm text-mute">{score.ok}/{score.n}</span>} />
      <Card className="text-center">
        <p className="text-sm text-mute">arti: {forms[6]}</p>
        <p className="mt-2 text-xl font-semibold text-mute">{CONJ_PRONOUNS[p]} …</p>
        <p className="font-display text-[clamp(30px,9vw,44px)] font-extrabold">{verb}</p>
      </Card>
      <form onSubmit={submit}>
        <input
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={result !== null}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Ketik jawaban…"
          aria-label="Jawaban"
          className={cx(
            'min-h-12 w-full rounded-xl border bg-bg px-3 text-[17px] font-medium outline-none',
            result === null ? 'border-line focus:border-ink' : result ? 'border-ok bg-ok/10' : 'border-bad bg-bad/10',
          )}
        />
        {result === null && <UmlautBar target={ref} onChange={setValue} compact />}
        {result !== null && (
          <p className={cx('mt-2 font-semibold', result ? 'text-ok' : 'text-bad')}>
            {result ? 'Benar!' : `Jawaban: ${subj(p)} ${forms[p]}`}
          </p>
        )}
        <Button type="submit" variant="primary" block className="mt-2" disabled={result === null && !value.trim()}>
          {result === null ? 'Periksa' : 'Berikutnya'}
        </Button>
      </form>

      {result !== null && (
        <Card className="mt-3 p-0">
          <table className="w-full text-[15px]">
            <tbody>
              {CONJ_PRONOUNS.map((pr, i) => (
                <tr key={pr} className={cx('border-t border-line first:border-t-0', i === p && 'bg-soft')}>
                  <td className="w-2/5 px-3 py-2 text-mute">{pr}</td>
                  <td className={cx('px-3 py-2', i === p ? 'font-bold' : 'font-medium')}>{forms[i]}</td>
                  <td className="w-10 pr-1">
                    <SpeakButton text={`${subj(i)} ${forms[i]}`} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
