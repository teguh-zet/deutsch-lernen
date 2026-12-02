import { useEffect, useRef, useState } from 'react';
import { Copy } from 'lucide-react';
import { Button, Card, ScreenHeader } from '../../components/ui';
import { UmlautBar } from '../../components/UmlautBar';
import { DAY_NAMES, dayOfWeek, formatDate, today } from '../../lib/date';
import { wordCount } from '../../lib/text';
import { useStore } from '../../store/useStore';
import { WritingCorrection } from './WritingCorrection';

/** Jurnal harian (3–5 kalimat di hari kerja, 10–15 di hari Minggu). Tersimpan otomatis. */
export function JournalScreen() {
  const d = today();
  const saved = useStore((s) => s.journal[d] ?? '');
  const journal = useStore((s) => s.journal);
  const saveJournal = useStore((s) => s.saveJournal);
  const [text, setText] = useState(saved);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (text === saved) return;
    const t = setTimeout(() => saveJournal(d, text), 700);
    return () => clearTimeout(t);
  }, [text, saved, d, saveJournal]);

  const past = Object.keys(journal)
    .filter((k) => k !== d && journal[k]?.trim())
    .sort()
    .reverse()
    .slice(0, 60);

  return (
    <div>
      <ScreenHeader title="Jurnal" subtitle={`${DAY_NAMES[dayOfWeek(d)]}, ${formatDate(d)}`} />
      <Card>
        <p className="mb-2 text-sm text-mute">
          Tulis 3–5 kalimat tentang harimu (hari kerja) atau 10–15 kalimat (Minggu). Tersimpan otomatis di perangkat.
        </p>
        <textarea
          ref={ref}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Heute bin ich um 5 Uhr aufgestanden…"
          aria-label="Jurnal hari ini"
          className="min-h-44 w-full rounded-xl border border-line bg-bg p-3 text-[16px] leading-relaxed outline-none focus:border-ink"
        />
        <UmlautBar target={ref} onChange={setText} />
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-mute">{wordCount(text)} kata</span>
          <Button
            size="sm"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              } catch {
                ref.current?.select();
              }
            }}
          >
            <Copy size={15} /> {copied ? 'Tersalin' : 'Salin teks'}
          </Button>
        </div>
        <WritingCorrection text={text} task="Jurnal harian tentang kegiatan hari ini" level="A1–B1" />
      </Card>

      <Card>
        <h3 className="mb-1 font-display font-extrabold">Jurnal sebelumnya</h3>
        {!past.length && <p className="text-sm text-mute">Belum ada. Tulisan hari ini akan muncul di sini besok.</p>}
        {past.map((k) => (
          <details key={k} className="border-t border-line py-2 first:border-t-0">
            <summary className="cursor-pointer font-semibold">
              {formatDate(k)} · {wordCount(journal[k])} kata
            </summary>
            <p className="mt-2 whitespace-pre-wrap">{journal[k]}</p>
          </details>
        ))}
      </Card>
    </div>
  );
}
