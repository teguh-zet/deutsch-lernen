import { useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { NOUNS, PHRASES, VERBS, type VocabItem, germanOf } from '../../data';
import { NOUN_TOPICS } from '../../data/nouns';
import { ArticleWord, Chip, ScreenHeader, cx } from '../../components/ui';
import { SpeakButton } from '../../components/Speak';
import { UmlautBar } from '../../components/UmlautBar';
import { norm } from '../../lib/text';
import { isMature } from '../../lib/srs';
import { useStore } from '../../store/useStore';
import { CardDetails } from './SrsSession';

const ALL: VocabItem[] = [
  ...NOUNS.map((item) => ({ type: 'noun' as const, item })),
  ...VERBS.map((item) => ({ type: 'verb' as const, item })),
  ...PHRASES.map((item) => ({ type: 'phrase' as const, item })),
];

type Filter = 'all' | 'der' | 'die' | 'das' | 'verb' | 'phrase' | string;

/** Kamus mini: cari kata (Jerman atau Indonesia), filter per artikel/topik. */
export function WordList() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const cards = useStore((s) => s.cards);

  const list = useMemo(() => {
    const nq = norm(q);
    return ALL.filter((v) => {
      if (filter === 'verb' && v.type !== 'verb') return false;
      if (filter === 'phrase' && v.type !== 'phrase') return false;
      if (['der', 'die', 'das'].includes(filter) && !(v.type === 'noun' && v.item.article === filter)) return false;
      if (filter.startsWith('t:') && !(v.type === 'noun' && v.item.topic === filter.slice(2))) return false;
      if (!nq) return true;
      return norm(germanOf(v)).includes(nq) || norm(v.item.meaning).includes(nq);
    });
  }, [q, filter]);

  const filters: { v: Filter; label: string }[] = [
    { v: 'all', label: 'Semua' },
    { v: 'der', label: 'der' },
    { v: 'die', label: 'die' },
    { v: 'das', label: 'das' },
    { v: 'verb', label: 'Kata kerja' },
    { v: 'phrase', label: 'Frasa' },
    ...NOUN_TOPICS.map((t) => ({ v: `t:${t.id}`, label: t.label })),
  ];

  return (
    <div>
      <ScreenHeader title="Daftar kata" subtitle={`${list.length} entri`} />
      <div className="sticky top-0 z-10 -mx-4 bg-bg px-4 pb-2 pt-1">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3">
          <Search size={18} className="text-mute" />
          <input
            ref={ref}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari: Tisch, meja, Straße…"
            className="min-h-12 flex-1 bg-transparent text-[16px] outline-none focus-visible:outline-none"
            autoCapitalize="off"
            spellCheck={false}
            type="text"
            inputMode="search"
            enterKeyHint="search"
          />
          {q && (
            <button onClick={() => setQ('')} aria-label="Hapus pencarian" className="text-mute">
              <X size={18} />
            </button>
          )}
        </div>
        <UmlautBar target={ref} onChange={setQ} compact />
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {filters.map((f) => (
            <Chip key={f.v} active={filter === f.v} onClick={() => setFilter(f.v)}>
              {f.label}
            </Chip>
          ))}
        </div>
      </div>

      <ul className="overflow-hidden rounded-2xl border border-line bg-surface">
        {list.map((v) => {
          const id = v.item.id;
          const expanded = open === id;
          return (
            <li key={id} className="border-t border-line first:border-t-0">
              <button onClick={() => setOpen(expanded ? null : id)} className="flex min-h-14 w-full items-center gap-2 px-3 py-2 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-semibold">
                    {v.type === 'noun' ? <ArticleWord article={v.item.article} word={v.item.word} /> : germanOf(v)}
                  </span>
                  <span className="block truncate text-sm text-mute">{v.item.meaning}</span>
                </span>
                {isMature(cards[id]) && <span className="rounded-full bg-ok/15 px-2 py-0.5 text-xs font-semibold text-ok">hafal</span>}
                <SpeakButton text={germanOf(v)} size="sm" />
              </button>
              {expanded && (
                <div className={cx('px-3 pb-3')}>
                  <CardDetails v={v} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!list.length && <p className="mt-6 text-center text-mute">Tidak ditemukan.</p>}
    </div>
  );
}
