import { BookA, ChevronRight, Layers, ListOrdered, Shapes } from 'lucide-react';
import { DECKS, DECK_LABEL } from '../../data';
import { Card, ProgressBar } from '../../components/ui';
import { isDue, isMature } from '../../lib/srs';
import { todayLog, useStore } from '../../store/useStore';
import { useNav } from '../../store/nav';

type Deck = keyof typeof DECKS;

export function VocabScreen() {
  const push = useNav((s) => s.push);
  const cards = useStore((s) => s.cards);
  const newPerDay = useStore((s) => s.settings.newPerDay);
  const newToday = useStore((s) => todayLog(s).newCards);

  const stat = (d: Deck) => {
    const ids = DECKS[d];
    const now = Date.now();
    let due = 0, fresh = 0, mature = 0;
    for (const id of ids) {
      const c = cards[id];
      if (!c || c.phase === 'new') fresh++;
      else if (isDue(c, now)) due++;
      if (isMature(c)) mature++;
    }
    return { due, fresh, mature, total: ids.length };
  };
  const all = stat('all');
  const newLeft = Math.max(0, newPerDay - newToday);

  return (
    <div>
      <h1 className="mb-1 font-display text-[26px] font-extrabold">Kosakata</h1>
      <p className="mb-4 text-mute">Kartu pintar, latihan artikel, dan kamus mini.</p>

      <button onClick={() => push({ name: 'srs', deck: 'all' })} className="mb-3 block w-full text-left">
        <Card accent="gold" className="mb-0">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-soft">
              <Layers className="text-ink" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-extrabold">Mulai sesi kartu</p>
              <p className="text-sm text-mute">
                {all.due} ulasan jatuh tempo · {Math.min(newLeft, all.fresh)} kata baru hari ini
              </p>
            </div>
            <ChevronRight className="text-mute" />
          </div>
          <ProgressBar value={all.mature / all.total} className="mt-3" />
          <p className="mt-1 text-xs text-mute">
            {all.mature} dari {all.total} kartu sudah hafal jangka panjang (interval ≥ 21 hari)
          </p>
        </Card>
      </button>

      <div className="mb-3 grid grid-cols-3 gap-2">
        {(['noun', 'verb', 'phrase'] as Deck[]).map((d) => {
          const s = stat(d);
          return (
            <button key={d} onClick={() => push({ name: 'srs', deck: d })} className="rounded-2xl border border-line bg-surface p-3 text-left">
              <p className="text-sm font-semibold">{DECK_LABEL[d]}</p>
              <p className="font-display text-2xl font-extrabold">{s.due}</p>
              <p className="text-xs text-mute">jatuh tempo · {s.total} kartu</p>
            </button>
          );
        })}
      </div>

      <Tile
        icon={<span className="font-display text-sm font-extrabold"><span className="text-der">der</span> <span className="text-die">die</span> <span className="text-das">das</span></span>}
        title="Gender trainer"
        text="Tebak artikel dengan warna: biru der, merah die, hijau das."
        onClick={() => push({ name: 'gender' })}
      />
      <Tile icon={<Shapes />} title="Latihan plural" text="Tulis bentuk jamak (die Tische, die Kinder…)." onClick={() => push({ name: 'plural' })} />
      <Tile icon={<ListOrdered />} title="Konjugasi cepat" text="Ketik bentuk kata kerja Präsens (ich, du, er…)." onClick={() => push({ name: 'conj' })} />
      <Tile icon={<BookA />} title="Daftar kata & cari" text="Kamus mini dengan contoh kalimat dan suara." onClick={() => push({ name: 'wordlist' })} />
    </div>
  );
}

export function Tile({ icon, title, text, onClick, badge }: { icon: React.ReactNode; title: string; text: string; onClick: () => void; badge?: React.ReactNode }) {
  return (
    <button onClick={onClick} className="mb-2 flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left">
      <div className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-surface-2 text-ink">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-mute">{text}</p>
      </div>
      {badge}
      <ChevronRight className="flex-none text-mute" size={20} />
    </button>
  );
}
