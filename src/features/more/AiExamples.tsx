import { useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { SpeakButton } from '../../components/Speak';
import { AiError, makeExamples, type ExampleSentence } from '../../services/ai';
import { currentLevel } from '../../lib/progress';
import { useStore } from '../../store/useStore';

const cache = new Map<string, ExampleSentence[]>();

/** Tombol "contoh kalimat dari Claude" — hanya tampil bila API key sudah diisi. */
export function AiExamples({ word, meaning, label }: { word: string; meaning: string; label: ReactNode }) {
  const apiKey = useStore((s) => s.settings.aiKey);
  const model = useStore((s) => s.settings.aiModel);
  const lessons = useStore((s) => s.lessons);
  const [list, setList] = useState<ExampleSentence[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!apiKey) return null;

  const run = async () => {
    const level = currentLevel(lessons);
    const key = `${word}|${level}`;
    if (cache.has(key)) return setList(cache.get(key)!);
    setBusy(true);
    setErr('');
    try {
      const r = await makeExamples({ apiKey, model }, word, meaning, level);
      cache.set(key, r);
      setList(r);
    } catch (e) {
      setErr(e instanceof AiError ? e.message : 'Gagal membuat contoh.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {!list && (
        <button onClick={run} disabled={busy} className="flex min-h-10 items-center gap-1.5 text-sm font-semibold text-der">
          {busy ? <Loader2 size={16} className="animate-spin" /> : null}
          {busy ? 'Claude sedang menulis…' : label}
        </button>
      )}
      {err && <p className="text-sm text-bad">{err}</p>}
      {list && (
        <div className="space-y-2">
          {list.map((x) => (
            <div key={x.de} className="rounded-xl border border-line p-2.5">
              <p className="flex items-center gap-1 font-semibold">
                <span className="flex-1">{x.de}</span>
                <SpeakButton text={x.de} size="sm" />
              </p>
              <p className="text-sm text-mute">{x.id}</p>
              {x.catatan && <p className="text-xs text-mute">{x.catatan}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
