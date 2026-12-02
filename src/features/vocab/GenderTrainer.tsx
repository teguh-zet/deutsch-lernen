import { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { NOUNS } from '../../data';
import type { Article, Noun } from '../../data/types';
import { ArticleWord, Button, Card, ProgressBar, ScreenHeader, articleBorder, articleColor, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { ARTICLE_LABEL, genderHint } from '../../lib/gender';
import { shuffle } from '../../lib/text';
import { useStore } from '../../store/useStore';

const ROUND = 10;
const ARTICLES: Article[] = ['der', 'die', 'das'];

/** Pilih kata untuk satu ronde: utamakan kata yang pernah salah, sisanya acak. */
function pickRound(mistakeWords: Set<string>): Noun[] {
  const weak = shuffle(NOUNS.filter((n) => mistakeWords.has(n.word))).slice(0, 4);
  const rest = shuffle(NOUNS.filter((n) => !weak.includes(n))).slice(0, ROUND - weak.length);
  return shuffle([...weak, ...rest]);
}

/** Latihan cepat tebak artikel dengan warna konsisten: der biru · die merah · das hijau. */
export function GenderTrainer() {
  const mistakes = useStore((s) => s.mistakes);
  const recordMistake = useStore((s) => s.recordMistake);
  const addXp = useStore((s) => s.addXp);
  const autoSpeak = useStore((s) => s.settings.autoSpeak);
  const say = useSpeak();

  const weakSet = useMemo(
    () => new Set(Object.values(mistakes).filter((m) => m.kind === 'gender').map((m) => m.prompt)),
    // hanya dihitung saat ronde dimulai
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [round, setRound] = useState(() => pickRound(weakSet));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Article | null>(null);
  const [right, setRight] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);

  const n = round[i];
  const finished = i >= round.length;

  const choose = (a: Article) => {
    if (picked) return;
    setPicked(a);
    const ok = a === n.article;
    if (autoSpeak) say(`${n.article} ${n.word}`);
    if (ok) {
      setRight((r) => r + 1);
      setStreak((s) => {
        setBest((b) => Math.max(b, s + 1));
        return s + 1;
      });
      addXp(2);
    } else {
      setStreak(0);
      addXp(1);
      recordMistake({
        key: `gender:${n.word}`,
        kind: 'gender',
        prompt: n.word,
        answer: n.article,
        speak: `${n.article} ${n.word}`,
        note: n.meaning,
        options: ARTICLES,
      });
    }
  };

  const next = () => {
    setPicked(null);
    setI((x) => x + 1);
  };

  const restart = () => {
    setRound(pickRound(new Set(Object.values(useStore.getState().mistakes).filter((m) => m.kind === 'gender').map((m) => m.prompt))));
    setI(0);
    setRight(0);
    setStreak(0);
    setPicked(null);
  };

  return (
    <div>
      <ScreenHeader title="der · die · das" subtitle="Tebak artikel kata benda" />
      {finished ? (
        <Card className="text-center">
          <Trophy className="mx-auto mb-2 text-gold" size={40} />
          <p className="font-display text-2xl font-extrabold">
            {right}/{round.length}
          </p>
          <p className="text-mute">Beruntun terbaik: {best}. Kata yang salah masuk ke Bank Kesalahan.</p>
          <Button variant="primary" className="mt-4" onClick={restart}>
            Ronde baru
          </Button>
        </Card>
      ) : (
        <>
          <div className="mb-2 flex justify-between text-sm text-mute">
            <span>
              Kata {i + 1}/{round.length}
            </span>
            <span>
              {right} benar · beruntun {streak}
            </span>
          </div>
          <ProgressBar value={i / round.length} className="mb-3" />
          <Card className="relative flex min-h-52 flex-col items-center justify-center text-center">
            <SpeakButton text={picked ? `${n.article} ${n.word}` : n.word} withSlow className="absolute right-1 top-1" />
            {picked ? (
              <ArticleWord article={n.article} word={n.word} className="animate-pop font-display text-[clamp(30px,9vw,44px)] leading-tight" />
            ) : (
              <p className="font-display text-[clamp(30px,9vw,44px)] font-extrabold leading-tight">{n.word}</p>
            )}
            <p className="mt-1 text-mute">{n.meaning}</p>
            {picked && n.plural && <p className="mt-1 text-sm text-mute">Jamak: {n.plural}</p>}
          </Card>

          <div className="grid grid-cols-3 gap-2.5">
            {ARTICLES.map((a) => {
              const isAns = picked && a === n.article;
              const isWrong = picked === a && a !== n.article;
              return (
                <button
                  key={a}
                  onClick={() => choose(a)}
                  className={cx(
                    'grid min-h-20 place-content-center rounded-2xl border-[3px] bg-surface font-display text-[26px] font-extrabold transition active:scale-95',
                    articleColor[a],
                    articleBorder[a],
                    isAns && 'bg-ok/15 ring-4 ring-ok/40',
                    isWrong && 'animate-shake opacity-60',
                    picked && !isAns && !isWrong && 'opacity-40',
                  )}
                >
                  {a}
                  <span className="text-xs font-semibold text-mute">{ARTICLE_LABEL[a]}</span>
                </button>
              );
            })}
          </div>

          {picked && (
            <div className="animate-pop mt-3">
              <div className={cx('rounded-xl border p-3', picked === n.article ? 'border-ok bg-ok/10' : 'border-bad bg-bad/10')}>
                <p className={cx('font-semibold', picked === n.article ? 'text-ok' : 'text-bad')}>
                  {picked === n.article ? 'Benar!' : `Belum tepat — ${n.article} ${n.word}`}
                </p>
                <p className="text-sm">{genderHint(n.word, n.article)}</p>
                <p className="mt-2 flex items-center gap-1 text-[15px]">
                  <span className="flex-1 font-medium">{n.example.de}</span>
                  <SpeakButton text={n.example.de} size="sm" />
                </p>
                <p className="text-sm text-mute">{n.example.id}</p>
              </div>
              <Button variant="primary" block className="mt-3" onClick={next}>
                {i + 1 < round.length ? 'Kata berikutnya' : 'Lihat hasil'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
