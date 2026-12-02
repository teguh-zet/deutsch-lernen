import { useState } from 'react';
import { Briefcase, Bus, Clock, Coffee, Hand, HeartPulse, Hotel, MessageCircle, ShoppingBag } from 'lucide-react';
import { PHRASE_CATEGORIES } from '../../data/phrases';
import { Button, Card, ScreenHeader } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { isMature } from '../../lib/srs';
import { useStore } from '../../store/useStore';
import { useNav } from '../../store/nav';

const ICONS: Record<string, React.ReactNode> = {
  sapaan: <Hand />,
  alltag: <MessageCircle />,
  zahlen: <Clock />,
  restoran: <Coffee />,
  belanja: <ShoppingBag />,
  reise: <Bus />,
  hotel: <Hotel />,
  kesehatan: <HeartPulse />,
  kerja: <Briefcase />,
};

/** Tab Frasa: kalimat siap pakai per situasi (Alltag & Reise). */
export function PhrasesScreen() {
  const push = useNav((s) => s.push);
  const cards = useStore((s) => s.cards);
  return (
    <div>
      <h1 className="mb-1 font-display text-[26px] font-extrabold">Frasa</h1>
      <p className="mb-4 text-mute">Kalimat siap pakai untuk sehari-hari dan perjalanan, lengkap dengan suara.</p>
      <div className="grid grid-cols-2 gap-2">
        {PHRASE_CATEGORIES.map((c) => {
          const learned = c.phrases.filter((p) => isMature(cards[p.id])).length;
          return (
            <button key={c.id} onClick={() => push({ name: 'phraseCat', id: c.id })} className="rounded-2xl border border-line bg-surface p-3 text-left">
              <div className="mb-2 grid h-10 w-10 place-items-center rounded-xl bg-soft text-ink">{ICONS[c.id]}</div>
              <p className="font-semibold leading-tight">{c.title}</p>
              <p className="mt-0.5 text-xs text-mute">
                {c.phrases.length} frasa{learned ? ` · ${learned} hafal` : ''}
              </p>
            </button>
          );
        })}
      </div>
      <Button block className="mt-4" onClick={() => push({ name: 'srs', deck: 'phrase' })}>
        Hafalkan frasa dengan kartu pintar
      </Button>
    </div>
  );
}

export function PhraseCategoryScreen({ id }: { id: string }) {
  const cat = PHRASE_CATEGORIES.find((c) => c.id === id)!;
  const [hide, setHide] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const say = useSpeak();
  return (
    <div>
      <ScreenHeader title={cat.title} subtitle={cat.description} />
      <div className="mb-3 flex gap-2 whitespace-nowrap">
        <Button size="sm" onClick={() => say(cat.phrases.map((p) => p.de))}>
          Putar semua
        </Button>
        <Button
          size="sm"
          variant={hide ? 'primary' : 'secondary'}
          onClick={() => {
            setHide((h) => !h);
            setRevealed(new Set());
          }}
        >
          {hide ? 'Tampilkan Jerman' : 'Mode tes'}
        </Button>
      </div>
      <Card className="p-0">
        {cat.phrases.map((p) => {
          const hidden = hide && !revealed.has(p.id);
          return (
            <div key={p.id} className="flex items-start gap-1 border-t border-line px-4 py-3 first:border-t-0">
              <div className="min-w-0 flex-1">
                {hidden ? (
                  <button
                    onClick={() => setRevealed((r) => new Set(r).add(p.id))}
                    className="mb-0.5 rounded-lg bg-line/60 px-2 py-1 text-sm font-semibold text-mute"
                  >
                    Ketuk untuk lihat Jerman
                  </button>
                ) : (
                  <p className="text-[17px] font-semibold">{p.de}</p>
                )}
                <p className="text-mute">{p.meaning}</p>
                {p.note && <p className="mt-0.5 text-xs text-mute">💡 {p.note}</p>}
              </div>
              <SpeakButton text={p.de} withSlow size="sm" />
            </div>
          );
        })}
      </Card>
    </div>
  );
}
