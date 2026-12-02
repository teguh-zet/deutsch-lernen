import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui';
import { SpeakButton } from '../../components/Speak';
import { AiError, correctText, type Correction } from '../../services/ai';
import { useStore } from '../../store/useStore';
import { useNav } from '../../store/nav';

/** Tombol "Koreksi dengan Claude" + hasil koreksi. Tanpa API key: tampilkan petunjuk. */
export function WritingCorrection({ text, task, level }: { text: string; task: string; level: string }) {
  const apiKey = useStore((s) => s.settings.aiKey);
  const model = useStore((s) => s.settings.aiModel);
  const addXp = useStore((s) => s.addXp);
  const push = useNav((s) => s.push);
  const [res, setRes] = useState<Correction | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  if (!apiKey)
    return (
      <p className="text-sm text-mute">
        Ingin dikoreksi otomatis?{' '}
        <button className="font-semibold text-der underline" onClick={() => push({ name: 'settings' })}>
          Hubungkan Claude di Pengaturan
        </button>
        .
      </p>
    );

  const run = async () => {
    if (!text.trim()) return;
    setBusy(true);
    setErr('');
    try {
      setRes(await correctText({ apiKey, model }, text, task, level));
      addXp(5);
    } catch (e) {
      setErr(e instanceof AiError ? e.message : 'Gagal mengoreksi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Button variant="primary" block onClick={run} disabled={busy || !text.trim()}>
        {busy ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
        {busy ? 'Claude sedang memeriksa…' : 'Koreksi dengan Claude'}
      </Button>
      {err && <p className="mt-2 text-sm text-bad">{err}</p>}
      {res && (
        <div className="animate-pop mt-3 rounded-xl bg-soft p-3 text-[15px]">
          <p className="text-sm text-mute">Versi yang sudah dikoreksi{res.level ? ` · perkiraan level ${res.level}` : ''}</p>
          <p className="mt-1 whitespace-pre-wrap font-semibold">{res.perbaikan}</p>
          <SpeakButton text={res.perbaikan.split(/(?<=[.!?])\s+/)} withSlow size="sm" />
          {res.kesalahan.length ? (
            <ul className="mt-2 space-y-2">
              {res.kesalahan.map((k, i) => (
                <li key={i}>
                  <s className="text-bad">{k.salah}</s> → <b className="text-ok">{k.benar}</b>
                  <div className="text-sm text-mute">{k.alasan}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">Tidak ada kesalahan. Bagus sekali!</p>
          )}
          {res.bagus && <p className="mt-2">👍 Sudah bagus: {res.bagus}</p>}
          {res.saran && <p className="mt-1">💡 Saran: {res.saran}</p>}
        </div>
      )}
    </div>
  );
}
