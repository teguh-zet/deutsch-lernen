import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, PartyPopper, Sparkles } from 'lucide-react';
import { DECKS, DECK_LABEL, germanOf, lookup, type VocabItem } from '../../data';
import { ArticleWord, Button, Card, ProgressBar, ScreenHeader, Segmented, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { buildQueue, GRADE_LABELS, newCard, previewLabel, type Grade } from '../../lib/srs';
import { todayLog, useStore } from '../../store/useStore';
import { AiExamples } from '../more/AiExamples';

type Deck = keyof typeof DECKS;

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
  const say = useSpeak();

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
  };

  const id = queue[0];
  const v = id ? lookup(id) : undefined;
  const state = id ? (cards[id] ?? newCard()) : undefined;
  const total = done + queue.length;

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
            }}
            aria-label="Balik arah kartu"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface"
          >
            <ArrowLeftRight size={20} />
          </button>
        }
      />
      <Segmented value={deck} options={deckOptions} onChange={changeDeck} className="mb-3" />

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
            <span>{queue.length} tersisa</span>
          </div>
          <ProgressBar value={total ? done / total : 0} className="mb-3" />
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
    </div>
  );
}

function FlashCard({ v, flipped, reverse, onFlip }: { v: VocabItem; flipped: boolean; reverse: boolean; onFlip: () => void }) {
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
        'relative mb-3 flex min-h-64 flex-col items-center justify-center rounded-2xl border bg-surface px-5 pb-5 pt-12 text-center shadow-[0_10px_24px_-18px_rgba(0,0,0,.6)]',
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
      {!flipped && <p className="mt-4 text-sm text-mute">Ketuk untuk melihat jawaban</p>}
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
            <span className="flex-1">{ex.de}</span>
            <SpeakButton text={ex.de} withSlow size="sm" />
          </p>
          <p className="text-sm text-mute">{ex.id}</p>
        </div>
      )}
      <AiExamples word={germanOf(v)} meaning={v.item.meaning} label={<><Sparkles size={16} /> Contoh lain dari Claude</>} />
    </div>
  );
}
