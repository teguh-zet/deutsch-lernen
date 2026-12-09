import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Flame, PartyPopper, Sparkles } from 'lucide-react';
import { DECKS, DECK_LABEL, NOUNS, PHRASES, VERBS, germanOf, lookup, type VocabItem } from '../../data';
import { shuffle } from '../../lib/text';
import { ArticleWord, Button, Card, ProgressBar, ScreenHeader, Segmented, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { Highlight, formNoteText } from '../../components/Highlight';
import { buildQueue, GRADE_LABELS, newCard, previewLabel, type Grade } from '../../lib/srs';
import { todayLog, useStore } from '../../store/useStore';
import { AiExamples } from '../more/AiExamples';

type Deck = keyof typeof DECKS;
type Mode = 'flip' | 'choice';

const POOL: Record<VocabItem['type'], VocabItem[]> = {
  noun: NOUNS.map((item) => ({ type: 'noun' as const, item })),
  verb: VERBS.map((item) => ({ type: 'verb' as const, item })),
  phrase: PHRASES.map((item) => ({ type: 'phrase' as const, item })),
};

/** 4 pilihan: 1 benar + 3 pengecoh dari jenis kata yang sama (arti atau teks Jerman, sesuai arah). */
function makeOptions(v: VocabItem, reverse: boolean): string[] {
  const label = (x: VocabItem) => (reverse ? germanOf(x) : x.item.meaning);
  const right = label(v);
  const seen = new Set([right, v.item.meaning]);
  const wrong: string[] = [];
  for (const x of shuffle(POOL[v.type])) {
    const l = label(x);
    if (seen.has(l) || seen.has(x.item.meaning)) continue;
    seen.add(l);
    wrong.push(l);
    if (wrong.length === 3) break;
  }
  return shuffle([right, ...wrong]);
}

const GRADE_STYLE: Record<Grade, string> = {
  1: 'border-bad text-bad',
  2: 'border-[#d98a00] text-[#b07000] dark:text-gold',
  3: 'border-ok text-ok',
  4: 'border-der text-der',
};

/** Kartu pintar dengan spaced repetition. */
export function SrsSession({ deck: initialDeck = 'all' }: { deck?: Deck }) {
  const [deck, setDeck] = useState<Deck>(initialDeck);
  const [reverse, setReverse] = useState(false);
  const cards = useStore((s) => s.cards);
  const newPerDay = useStore((s) => s.settings.newPerDay);
  const autoSpeak = useStore((s) => s.settings.autoSpeak);
  const newToday = useStore((s) => todayLog(s).newCards);
  const gradeCard = useStore((s) => s.gradeCard);
  const recordMistake = useStore((s) => s.recordMistake);
  const mode: Mode = useStore((s) => s.settings.cardMode) ?? 'flip';
  const updateSettings = useStore((s) => s.updateSettings);
  const say = useSpeak();
  // status permainan pilihan ganda
  const [picked, setPicked] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [score, setScore] = useState({ ok: 0, n: 0 });

  // Antrean dibangun sekali per dek/sesi; kartu "Lagi" disisipkan kembali di belakang.
  const build = (d: Deck) => {
    const st = useStore.getState();
    return buildQueue({ ids: DECKS[d], cards: st.cards, newLimit: Math.max(0, st.settings.newPerDay - todayLog(st).newCards) });
  };
  const [queue, setQueue] = useState<string[]>(() => build(initialDeck));
  const [done, setDone] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const changeDeck = (d: Deck) => {
    setDeck(d);
    setQueue(build(d));
    setDone(0);
    setFlipped(false);
    setPicked(null);
  };

  const id = queue[0];
  const v = id ? lookup(id) : undefined;
  const state = id ? (cards[id] ?? newCard()) : undefined;
  const total = done + queue.length;
  const [round, setRound] = useState(0);
  const options = useMemo(() => (v ? makeOptions(v, reverse) : []), [id, reverse, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const rightLabel = v ? (reverse ? germanOf(v) : v.item.meaning) : '';

  const pick = (o: string) => {
    if (picked || !v) return;
    setPicked(o);
    const ok = o === rightLabel;
    setScore((x) => ({ ok: x.ok + (ok ? 1 : 0), n: x.n + 1 }));
    setCombo((c) => {
      const n = ok ? c + 1 : 0;
      setBestCombo((b) => Math.max(b, n));
      return n;
    });
    if (autoSpeak) say(germanOf(v));
  };
  const nextChoice = () => {
    if (!picked) return;
    grade(picked === rightLabel ? 3 : 1);
    setPicked(null);
    setRound((r) => r + 1);
  };

  useEffect(() => {
    if (v && autoSpeak && !reverse) say(germanOf(v));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const flip = () => {
    if (!v) return;
    setFlipped(true);
    if (reverse && autoSpeak) say(germanOf(v));
  };

  const grade = (g: Grade) => {
    if (!id || !v) return;
    gradeCard(id, g);
    if (g === 1) {
      recordMistake({
        key: `kata:${id}`,
        kind: 'kata',
        prompt: germanOf(v),
        answer: v.item.meaning,
        speak: germanOf(v),
      });
    }
    const next = useStore.getState().cards[id];
    setQueue((q) => {
      const rest = q.slice(1);
      // kartu yang masih dalam langkah belajar (< 20 menit) muncul lagi di sesi ini
      if (next.phase !== 'review' && next.due - Date.now() < 20 * 60_000) {
        const pos = Math.min(rest.length, g === 1 ? 3 : 6);
        return [...rest.slice(0, pos), id, ...rest.slice(pos)];
      }
      return rest;
    });
    if (next.phase === 'review') setDone((d) => d + 1);
    setFlipped(false);
  };

  // pintasan keyboard (berguna di desktop/tablet)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (mode === 'choice') {
        if (!picked && ['1', '2', '3', '4'].includes(e.key)) pick(options[Number(e.key) - 1]);
        else if (picked && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          nextChoice();
        }
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!flipped) flip();
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) grade(Number(e.key) as Grade);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const deckOptions = useMemo(() => (Object.keys(DECK_LABEL) as Deck[]).map((d) => ({ value: d, label: DECK_LABEL[d] })), []);

  return (
    <div>
      <ScreenHeader
        title="Kartu pintar"
        subtitle={`${DECK_LABEL[deck]} · ${reverse ? 'Indonesia → Jerman' : 'Jerman → Indonesia'}`}
        right={
          <button
            onClick={() => {
              setReverse((r) => !r);
              setFlipped(false);
              setPicked(null);
            }}
            aria-label="Balik arah kartu"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface"
          >
            <ArrowLeftRight size={20} />
          </button>
        }
      />
      <Segmented value={deck} options={deckOptions} onChange={changeDeck} className="mb-2" />
      <Segmented<Mode>
        value={mode}
        onChange={(m) => {
          updateSettings({ cardMode: m });
          setFlipped(false);
          setPicked(null);
        }}
        options={[
          { value: 'flip', label: 'Balik kartu' },
          { value: 'choice', label: '🎯 Pilihan ganda' },
        ]}
        className="mb-3"
      />

      {!v ? (
        <Card className="text-center">
          <PartyPopper className="mx-auto mb-2 text-gold" size={40} />
          <p className="font-display text-xl font-extrabold">Sesi selesai!</p>
          <p className="mt-1 text-mute">
            Tidak ada kartu yang jatuh tempo di dek ini. {newToday >= newPerDay ? 'Target kata baru hari ini sudah tercapai.' : ''} Kembali lagi nanti
            atau ganti dek.
          </p>
        </Card>
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between text-sm text-mute">
            <span>
              {state!.phase === 'new' ? 'Kartu baru' : state!.phase === 'review' ? 'Ulasan' : 'Sedang dipelajari'}
            </span>
            {mode === 'choice' && score.n > 0 ? (
              <span className="flex items-center gap-2">
                {combo >= 2 && (
                  <span className="animate-pop flex items-center gap-0.5 font-bold text-red">
                    <Flame size={15} /> Kombo {combo}
                  </span>
                )}
                <span>
                  {score.ok}/{score.n} benar
                </span>
              </span>
            ) : (
              <span>{queue.length} tersisa</span>
            )}
          </div>
          <ProgressBar value={total ? done / total : 0} className="mb-3" />
          {mode === 'choice' ? (
            <>
              <FlashCard v={v} flipped={!!picked} reverse={reverse} onFlip={() => {}} hideHint compact />
              <div className="grid gap-2">
                {options.map((o, i) => {
                  const st = !picked ? '' : o === rightLabel ? 'ok' : o === picked ? 'no' : 'dim';
                  return (
                    <button
                      key={o}
                      onClick={() => pick(o)}
                      className={cx(
                        'flex min-h-13 items-center gap-3 rounded-xl border-2 bg-surface px-3 text-left text-[16px] font-semibold transition active:scale-[0.99]',
                        st === '' && 'border-line',
                        st === 'ok' && 'border-ok bg-ok/15',
                        st === 'no' && 'animate-shake border-bad bg-bad/15',
                        st === 'dim' && 'border-line opacity-40',
                      )}
                    >
                      <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-surface-2 text-xs text-mute">{i + 1}</span>
                      <span className="min-w-0 flex-1">{o}</span>
                    </button>
                  );
                })}
              </div>
              {picked && (
                <div
                  className="animate-pop sticky z-10 -mx-4 mt-3 border-t border-line bg-bg/95 px-4 pb-2 pt-2 backdrop-blur"
                  style={{ bottom: 'calc(76px + env(safe-area-inset-bottom))' }}
                >
                  <p className={cx('mb-2 text-center font-bold', picked === rightLabel ? 'text-ok' : 'text-bad')}>
                    {picked === rightLabel
                      ? combo >= 3
                        ? `Benar! 🔥 ${combo} beruntun`
                        : 'Benar!'
                      : 'Belum tepat — kartu ini akan muncul lagi sebentar lagi'}
                  </p>
                  <Button variant="primary" size="lg" block onClick={nextChoice}>
                    Lanjut
                  </Button>
                </div>
              )}
              <p className="mt-3 text-center text-xs text-mute">
                Benar = dijadwalkan ulang seperti "Bagus" · Salah = "Lagi" + masuk Bank Kesalahan
                {bestCombo >= 3 ? ` · kombo terbaik ${bestCombo}` : ''}
              </p>
            </>
          ) : (
            <>
              <FlashCard v={v} flipped={flipped} reverse={reverse} onFlip={flip} />
              {!flipped ? (
                <Button variant="primary" size="lg" block onClick={flip}>
                  Tampilkan jawaban
                </Button>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {([1, 2, 3, 4] as Grade[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => grade(g)}
                      className={cx('grid min-h-16 place-content-center rounded-xl border-2 bg-surface px-1 text-center', GRADE_STYLE[g])}
                    >
                      <span className="text-[15px] font-bold">{GRADE_LABELS[g]}</span>
                      <span className="text-xs text-mute">{previewLabel(state!, g)}</span>
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-3 text-center text-xs text-mute">
                Lagi = lupa · Sulit = ingat dengan susah · Bagus = ingat · Mudah = langsung ingat
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}

function FlashCard({
  v,
  flipped,
  reverse,
  onFlip,
  hideHint,
  compact,
}: {
  v: VocabItem;
  flipped: boolean;
  reverse: boolean;
  onFlip: () => void;
  hideHint?: boolean;
  compact?: boolean;
}) {
  const de = germanOf(v);
  const front = reverse ? (
    <p className="text-2xl font-semibold">{v.item.meaning}</p>
  ) : v.type === 'noun' ? (
    <ArticleWord article={v.item.article} word={v.item.word} className="font-display text-[clamp(30px,9vw,44px)] font-extrabold leading-tight" />
  ) : (
    <p className="font-display text-[clamp(26px,8vw,40px)] font-extrabold leading-tight break-words">{de}</p>
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onFlip}
      className={cx(
        'relative mb-3 flex flex-col items-center justify-center rounded-2xl border bg-surface px-5 pb-5 pt-12 text-center',
        compact ? 'min-h-44' : 'min-h-64',
        ' shadow-[0_10px_24px_-18px_rgba(0,0,0,.6)]',
        v.type === 'noun' && !reverse ? `border-l-[6px] ${v.item.article === 'der' ? 'border-l-der' : v.item.article === 'die' ? 'border-l-die' : 'border-l-das'} border-line` : 'border-line',
      )}
    >
      <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-mute">
        {reverse ? 'Indonesia' : v.type === 'noun' ? 'Nomen' : v.type === 'verb' ? 'Verb' : 'Frasa'}
      </span>
      {!reverse && <SpeakButton text={de} withSlow className="absolute right-1 top-1" />}
      {front}
      {flipped && (
        <div className="animate-pop mt-4 w-full border-t border-line pt-4">
          {reverse ? (
            <div className="flex items-center justify-center gap-1">
              {v.type === 'noun' ? (
                <ArticleWord article={v.item.article} word={v.item.word} className="text-2xl" />
              ) : (
                <span className="text-2xl font-bold">{de}</span>
              )}
              <SpeakButton text={de} withSlow size="sm" />
            </div>
          ) : (
            <p className="text-xl font-semibold">{v.item.meaning}</p>
          )}
          <CardDetails v={v} />
        </div>
      )}
      {!flipped && !hideHint && <p className="mt-4 text-sm text-mute">Ketuk untuk melihat jawaban</p>}
      {!flipped && hideHint && <p className="mt-4 text-sm text-mute">{reverse ? 'Pilih bahasa Jermannya' : 'Pilih artinya'}</p>}
    </div>
  );
}

export function CardDetails({ v }: { v: VocabItem }) {
  const ex = v.type === 'phrase' ? null : v.item.example;
  return (
    <div className="mt-2 space-y-2 text-left text-[15px]" onClick={(e) => e.stopPropagation()}>
      {v.type === 'noun' && (
        <p className="text-center text-mute">
          Jamak: <span className="font-semibold text-ink">{v.item.plural ?? '— (tidak lazim)'}</span>
        </p>
      )}
      {v.type === 'verb' && (
        <p className="text-center text-mute">
          Perfekt: <span className="font-semibold text-ink">er {v.item.perfekt}</span>
          {v.item.prefix && <span> · terpisah ({v.item.prefix}-)</span>}
        </p>
      )}
      {v.type === 'phrase' && v.item.note && <p className="text-center text-sm text-mute">{v.item.note}</p>}
      {ex && (
        <div className="rounded-xl bg-soft p-3">
          <p className="flex items-center gap-1 font-semibold">
            <span className="flex-1">{v.type === 'verb' ? <Highlight text={ex.de} words={v.item.form.words} /> : ex.de}</span>
            <SpeakButton text={ex.de} withSlow size="sm" />
          </p>
          <p className="text-sm text-mute">{ex.id}</p>
          {v.type === 'verb' && (
            <p className="mt-2 border-t border-line/70 pt-2 text-sm">
              <b className="text-der">{v.item.form.words.join(' … ')}</b> = {v.item.word}
              <span className="text-mute"> · {formNoteText(v.item.form.note)}</span>
            </p>
          )}
        </div>
      )}
      <AiExamples word={germanOf(v)} meaning={v.item.meaning} label={<><Sparkles size={16} /> Contoh lain dari Claude</>} />
    </div>
  );
}
