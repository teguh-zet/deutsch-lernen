import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, RotateCcw, Send } from 'lucide-react';
import { Button, Chip, ScreenHeader, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { UmlautBar } from '../../components/UmlautBar';
import { AiError, chatReply } from '../../services/ai';
import { useStore } from '../../store/useStore';
import { useNav } from '../../store/nav';

const TOPICS = ['Perkenalan diri', 'Pekerjaanku', 'Akhir pekan', 'Makanan', 'Di restoran', 'Di stasiun', 'Bebas'];
const LEVELS = ['A1', 'A2', 'B1', 'B2'];

type Line = { who: 'me' | 'bot' | 'fix'; text: string; tr?: string };
type Msg = { role: 'user' | 'assistant'; content: string };

/** Latihan percakapan dengan Claude (butuh API key di Pengaturan). */
export function ChatScreen() {
  const apiKey = useStore((s) => s.settings.aiKey);
  const model = useStore((s) => s.settings.aiModel);
  const autoSpeak = useStore((s) => s.settings.autoSpeakChat);
  const addXp = useStore((s) => s.addXp);
  const push = useNav((s) => s.push);
  const say = useSpeak();
  const [level, setLevel] = useState('A1');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), [lines, busy]);

  const turn = async (hist: Msg[]) => {
    setBusy(true);
    try {
      const r = await chatReply({ apiKey, model }, level, topic, hist);
      const add: Line[] = [];
      if (r.koreksi && hist.length) add.push({ who: 'fix', text: r.koreksi });
      add.push({ who: 'bot', text: r.jawab, tr: r.arti });
      setLines((l) => [...l, ...add]);
      setHistory([...hist, { role: 'assistant', content: r.jawab }]);
      if (autoSpeak) say(r.jawab);
      addXp(3);
    } catch (e) {
      setLines((l) => [...l, { who: 'fix', text: e instanceof AiError ? e.message : 'Gagal menghubungi Claude.' }]);
      // buang pesan user terakhir agar bisa dikirim ulang
      setHistory(hist.slice(0, -1));
    } finally {
      setBusy(false);
    }
  };

  const start = (t = topic, l = level) => {
    setTopic(t);
    setLevel(l);
    setLines([]);
    setHistory([]);
    if (apiKey) void turnWith([], t, l);
  };
  // varian turn dengan topik/level yang baru dipilih (state belum ter-update)
  const turnWith = async (hist: Msg[], t: string, l: string) => {
    setBusy(true);
    try {
      const r = await chatReply({ apiKey, model }, l, t, hist);
      setLines([{ who: 'bot', text: r.jawab, tr: r.arti }]);
      setHistory([{ role: 'user', content: 'Mulai percakapan.' }, { role: 'assistant', content: r.jawab }]);
      if (autoSpeak) say(r.jawab);
    } catch (e) {
      setLines([{ who: 'fix', text: e instanceof AiError ? e.message : 'Gagal menghubungi Claude.' }]);
    } finally {
      setBusy(false);
    }
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const v = input.trim();
    if (!v || busy) return;
    setInput('');
    setLines((l) => [...l, { who: 'me', text: v }]);
    const base: Msg[] = history.length ? history : [{ role: 'user', content: 'Mulai percakapan.' }, { role: 'assistant', content: 'Hallo!' }];
    void turn([...base, { role: 'user', content: v }]);
  };

  if (!apiKey)
    return (
      <div>
        <ScreenHeader title="Ngobrol" subtitle="Latihan percakapan dengan Claude" />
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="mb-3">
            Fitur ini memakai Claude untuk membalas dalam bahasa Jerman sesuai levelmu, memberi arti, dan mengoreksi kalimatmu. Hubungkan dulu dengan
            API key milikmu.
          </p>
          <Button variant="primary" onClick={() => push({ name: 'settings' })}>
            Buka Pengaturan
          </Button>
        </div>
      </div>
    );

  return (
    <div>
      <ScreenHeader
        title="Ngobrol"
        subtitle={`${topic} · ${level}`}
        right={
          <button onClick={() => start()} aria-label="Mulai baru" className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface">
            <RotateCcw size={18} />
          </button>
        }
      />
      <div className="mb-2 flex gap-1.5 overflow-x-auto">
        {LEVELS.map((l) => (
          <Chip key={l} active={l === level} onClick={() => start(topic, l)}>
            {l}
          </Chip>
        ))}
      </div>
      <div className="mb-3 flex gap-1.5 overflow-x-auto">
        {TOPICS.map((t) => (
          <Chip key={t} active={t === topic} onClick={() => start(t, level)}>
            {t}
          </Chip>
        ))}
      </div>

      <div className="mb-3 grid gap-2.5">
        {!lines.length && !busy && (
          <button onClick={() => start()} className="rounded-2xl border border-dashed border-line p-5 text-center text-mute">
            Ketuk untuk memulai percakapan tentang “{topic}”.
          </button>
        )}
        {lines.map((l, i) => (
          <div
            key={i}
            className={cx(
              'max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5',
              l.who === 'me' && 'justify-self-end rounded-br-md bg-ink text-bg',
              l.who === 'bot' && 'justify-self-start rounded-bl-md border border-line bg-surface',
              l.who === 'fix' && 'justify-self-end bg-soft text-sm',
            )}
          >
            {l.who === 'fix' && <b>Koreksi: </b>}
            {l.text}
            {l.who === 'bot' && (
              <>
                {l.tr && <span className="mt-1 block text-sm text-mute">{l.tr}</span>}
                <SpeakButton text={l.text} withSlow size="sm" className="-ml-2" />
              </>
            )}
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 justify-self-start rounded-2xl border border-line bg-surface px-3.5 py-2.5 text-mute">
            <Loader2 size={16} className="animate-spin" /> mengetik…
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] -mx-4 bg-bg px-4 pb-2 pt-1">
        <UmlautBar target={inputRef} onChange={setInput} compact />
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis dalam bahasa Jerman…"
            aria-label="Pesan"
            autoComplete="off"
            className="min-h-12 flex-1 rounded-xl border border-line bg-surface px-3 text-[16px] outline-none focus:border-ink"
          />
          <Button type="submit" variant="primary" disabled={busy || !input.trim()} aria-label="Kirim">
            <Send size={18} />
          </Button>
        </div>
      </form>
    </div>
  );
}
