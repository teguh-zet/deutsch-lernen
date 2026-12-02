import { useMemo, useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { Button, Card, Chip, Empty, ProgressBar, ScreenHeader, articleBorder, articleColor, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { shuffle } from '../../lib/text';
import { useStore, type Mistake, type MistakeKind } from '../../store/useStore';
import type { Article } from '../../data/types';

const KIND_LABEL: Record<MistakeKind, string> = {
  kata: 'Kosakata',
  gender: 'Artikel',
  plural: 'Plural',
  grammar: 'Grammar',
  konjugasi: 'Konjugasi',
};

/** Bank Kesalahan: daftar otomatis soal yang sering salah + mode ulang cepat. */
export function MistakesScreen() {
  const mistakes = useStore((s) => s.mistakes);
  const removeMistake = useStore((s) => s.removeMistake);
  const clearMistakes = useStore((s) => s.clearMistakes);
  const [filter, setFilter] = useState<MistakeKind | 'all'>('all');
  const [reviewing, setReviewing] = useState<string[] | null>(null);

  const list = useMemo(
    () =>
      Object.values(mistakes)
        .filter((m) => filter === 'all' || m.kind === filter)
        .sort((a, b) => b.count - a.count || b.last - a.last),
    [mistakes, filter],
  );
  const kinds = useMemo(() => [...new Set(Object.values(mistakes).map((m) => m.kind))], [mistakes]);

  if (reviewing) return <MistakeReview keys={reviewing} onExit={() => setReviewing(null)} />;

  return (
    <div>
      <ScreenHeader title="Bank Kesalahan" subtitle={`${Object.keys(mistakes).length} item · hilang setelah 2× benar berturut-turut`} />
      {!list.length ? (
        <Empty title="Bank kesalahan kosong 🎉">Jawaban yang salah di latihan mana pun otomatis masuk ke sini untuk diulang sebelum tidur.</Empty>
      ) : (
        <>
          <Button
            variant="primary"
            size="lg"
            block
            className="mb-3"
            onClick={() => setReviewing(shuffle(list.map((m) => m.key)).slice(0, 15))}
          >
            Ulangi {Math.min(15, list.length)} item sekarang
          </Button>
          <div className="mb-3 flex gap-1.5 overflow-x-auto">
            <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
              Semua
            </Chip>
            {kinds.map((k) => (
              <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>
                {KIND_LABEL[k]}
              </Chip>
            ))}
          </div>
          <Card className="p-0">
            {list.map((m) => (
              <div key={m.key} className="flex items-center gap-2 border-t border-line px-3 py-2.5 first:border-t-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-mute">
                    {KIND_LABEL[m.kind]} · salah {m.count}×{m.fixed ? ` · ${m.fixed}/2 benar` : ''}
                  </p>
                  <p className="truncate font-medium">{m.prompt}</p>
                  <p className="truncate text-sm font-semibold text-ok">{m.kind === 'gender' ? `${m.answer} ${m.prompt}` : m.answer}</p>
                </div>
                {m.speak && <SpeakButton text={m.speak} size="sm" />}
                <button onClick={() => removeMistake(m.key)} aria-label="Hapus" className="grid h-9 w-9 place-items-center text-mute">
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </Card>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (confirm('Kosongkan seluruh Bank Kesalahan?')) clearMistakes();
            }}
          >
            Kosongkan semua
          </Button>
        </>
      )}
    </div>
  );
}

function MistakeReview({ keys, onExit }: { keys: string[]; onExit: () => void }) {
  // salinan item saat sesi dimulai (item bisa terhapus dari store setelah dijawab benar)
  const [items] = useState<Mistake[]>(() => keys.map((k) => useStore.getState().mistakes[k]).filter(Boolean));
  const [i, setI] = useState(0);
  const [state, setState] = useState<{ shown: boolean; picked?: string }>({ shown: false });
  const [right, setRight] = useState(0);
  const reviewMistake = useStore((s) => s.reviewMistake);
  const say = useSpeak();

  if (i >= items.length)
    return (
      <div>
        <ScreenHeader title="Ulang kesalahan" />
        <Card className="text-center">
          <CheckCircle2 className="mx-auto mb-2 text-ok" size={40} />
          <p className="font-display text-2xl font-extrabold">
            {right}/{items.length}
          </p>
          <p className="text-mute">Item yang sudah 2× benar berturut-turut otomatis keluar dari bank.</p>
          <Button variant="primary" className="mt-4" onClick={onExit}>
            Kembali ke daftar
          </Button>
        </Card>
      </div>
    );

  const m = items[i];
  const answer = (ok: boolean) => {
    reviewMistake(m.key, ok);
    if (ok) setRight((r) => r + 1);
  };
  const next = () => {
    setI((x) => x + 1);
    setState({ shown: false });
  };

  return (
    <div>
      <ScreenHeader title="Ulang kesalahan" subtitle={`${i + 1}/${items.length} · ${KIND_LABEL[m.kind]}`} />
      <ProgressBar value={i / items.length} className="mb-3" />
      <Card className="min-h-40 text-center">
        <p className="text-sm text-mute">{m.kind === 'gender' ? 'der, die, atau das?' : m.kind === 'kata' ? 'Apa artinya?' : 'Jawab:'}</p>
        <p className="mt-2 font-display text-[clamp(22px,6.5vw,32px)] font-extrabold leading-tight">{m.prompt}</p>
        {m.note && m.kind !== 'grammar' && <p className="mt-1 text-mute">{m.note}</p>}
      </Card>

      {m.options && m.options.length > 0 ? (
        <div className={cx('grid gap-2', m.kind === 'gender' ? 'grid-cols-3' : 'grid-cols-1')}>
          {m.options.map((o) => {
            const st = !state.picked ? '' : o === m.answer ? 'ok' : o === state.picked ? 'no' : 'dim';
            const art = m.kind === 'gender' ? (o as Article) : null;
            return (
              <button
                key={o}
                onClick={() => {
                  if (state.picked) return;
                  setState({ shown: true, picked: o });
                  answer(o === m.answer);
                  if (m.speak) say(m.speak);
                }}
                className={cx(
                  'min-h-13 rounded-xl border-2 bg-surface px-3 text-lg font-bold',
                  art ? `${articleColor[art]} ${articleBorder[art]} font-display` : 'border-line text-left font-medium',
                  st === 'ok' && 'bg-ok/15 ring-4 ring-ok/40',
                  st === 'no' && 'animate-shake opacity-60',
                  st === 'dim' && 'opacity-40',
                )}
              >
                {o}
              </button>
            );
          })}
        </div>
      ) : !state.shown ? (
        <Button
          variant="primary"
          size="lg"
          block
          onClick={() => {
            setState({ shown: true });
            if (m.speak) say(m.speak);
          }}
        >
          Tampilkan jawaban
        </Button>
      ) : null}

      {state.shown && (
        <div className="animate-pop mt-3">
          <div className="rounded-xl bg-soft p-3">
            <p className="flex items-center gap-1 text-lg font-semibold">
              <span className="flex-1">{m.speak ?? m.answer}</span>
              {m.speak && <SpeakButton text={m.speak} withSlow size="sm" />}
            </p>
            {m.kind !== 'gender' && m.speak !== m.answer && <p className="text-sm text-mute">Jawaban: {m.answer}</p>}
            {m.note && m.kind === 'grammar' && <p className="text-sm text-mute">{m.note}</p>}
          </div>
          {m.options && m.options.length > 0 ? (
            <Button variant="primary" block className="mt-3" onClick={next}>
              Lanjut
            </Button>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                variant="danger"
                onClick={() => {
                  answer(false);
                  next();
                }}
              >
                Masih salah
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  answer(true);
                  next();
                }}
              >
                Sudah ingat
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
