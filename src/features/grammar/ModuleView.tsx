import { useMemo, useState } from 'react';
import { GRAMMAR_MODULES } from '../../data/grammar';
import { Card, ScreenHeader, Segmented } from '../../components/ui';
import { SpeakButton } from '../../components/Speak';
import { miniMd } from '../../lib/text';
import { useStore } from '../../store/useStore';
import { DrillRunner } from '../exercises/DrillRunner';

/** Satu modul grammar: ringkasan materi + latihan interaktif. */
export function ModuleView({ id }: { id: string }) {
  const m = GRAMMAR_MODULES.find((x) => x.id === id)!;
  const [tab, setTab] = useState<'materi' | 'latihan'>('materi');
  const recordDrill = useStore((s) => s.recordDrill);
  const best = useStore((s) => s.drills[id]);
  const items = useMemo(() => m.items, [m]);

  return (
    <div>
      <ScreenHeader title={m.title} subtitle={`${m.subtitle} · ${m.level}${best !== undefined ? ` · terbaik ${Math.round(best * 100)}%` : ''}`} />
      <Segmented
        value={tab}
        onChange={setTab}
        className="mb-3"
        options={[
          { value: 'materi', label: 'Materi' },
          { value: 'latihan', label: `Latihan (${items.length})` },
        ]}
      />
      {tab === 'materi' ? (
        <>
          <Card>
            <ul className="space-y-2.5">
              {m.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <span className="mt-2 h-2 w-2 flex-none rounded-full bg-gold" />
                  <span dangerouslySetInnerHTML={{ __html: miniMd(p) }} />
                </li>
              ))}
            </ul>
          </Card>
          {m.table && (
            <Card className="overflow-x-auto p-0">
              <table className="w-full min-w-[320px] border-collapse text-[15px]">
                <thead>
                  <tr>
                    {m.table.head.map((h, i) => (
                      <th key={i} className="border-b-2 border-ink px-3 py-2 text-left font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {m.table.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) => (
                        <td key={j} className={`border-b border-line px-3 py-2 ${j === 0 ? 'text-mute' : 'font-medium'}`}>
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
          <Card>
            <h3 className="mb-2 font-display font-extrabold">Contoh</h3>
            <div className="space-y-2">
              {m.examples.map((e) => (
                <div key={e.de} className="rounded-xl bg-soft p-3">
                  <p className="flex items-center gap-1 font-semibold">
                    <span className="flex-1">{e.de}</span>
                    <SpeakButton text={e.de} withSlow size="sm" />
                  </p>
                  <p className="text-sm text-mute">{e.id}</p>
                </div>
              ))}
            </div>
          </Card>
          <button onClick={() => setTab('latihan')} className="min-h-12 w-full rounded-xl bg-ink font-semibold text-bg">
            Mulai latihan
          </button>
        </>
      ) : (
        <DrillRunner items={items} scope={`mod:${id}`} title={m.title} onFinish={(s) => recordDrill(id, s)} />
      )}
    </div>
  );
}
