import { AlertTriangle, Compass, NotebookPen, Settings, Sparkles } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useNav } from '../../store/nav';
import { Tile } from '../vocab/VocabScreen';

export function MoreScreen() {
  const push = useNav((s) => s.push);
  const mistakes = useStore((s) => Object.keys(s.mistakes).length);
  const hasKey = useStore((s) => !!s.settings.aiKey);
  return (
    <div>
      <h1 className="mb-4 font-display text-[26px] font-extrabold">Lainnya</h1>
      <Tile
        icon={<AlertTriangle />}
        title="Bank Kesalahan"
        text="Soal & kata yang sering salah, siap diulang"
        onClick={() => push({ name: 'mistakes' })}
        badge={mistakes ? <span className="rounded-full bg-bad px-2 py-0.5 text-xs font-bold text-white">{mistakes}</span> : undefined}
      />
      <Tile icon={<NotebookPen />} title="Jurnal" text="Tulis harianmu dalam bahasa Jerman" onClick={() => push({ name: 'journal' })} />
      <Tile
        icon={<Sparkles />}
        title="Ngobrol dengan Claude"
        text={hasKey ? 'Latihan percakapan sesuai level' : 'Butuh API key (opsional)'}
        onClick={() => push({ name: 'chat' })}
      />
      <Tile icon={<Compass />} title="Panduan" text="Jalur cepat, jadwal mingguan, roadmap B2, sumber" onClick={() => push({ name: 'guide' })} />
      <Tile icon={<Settings />} title="Pengaturan" text="Target harian, suara, tema, cadangan data" onClick={() => push({ name: 'settings' })} />
    </div>
  );
}
