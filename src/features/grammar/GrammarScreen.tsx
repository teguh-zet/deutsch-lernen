import { BookOpen, CheckCircle2, ListChecks, ListOrdered } from 'lucide-react';
import { GRAMMAR_MODULES } from '../../data/grammar';
import { LESSONS, QUIZ } from '../../data/artifact';
import { Button, Card, ProgressBar, cx } from '../../components/ui';
import { doneLessons, lessonStat, nextLesson, phaseName } from '../../lib/progress';
import { useStore } from '../../store/useStore';
import { useNav } from '../../store/nav';
import { Tile } from '../vocab/VocabScreen';

export function GrammarScreen() {
  const push = useNav((s) => s.push);
  const drills = useStore((s) => s.drills);
  const lessons = useStore((s) => s.lessons);
  const next = nextLesson(lessons);
  const done = doneLessons(lessons);

  return (
    <div>
      <h1 className="mb-1 font-display text-[26px] font-extrabold">Grammatik</h1>
      <p className="mb-4 text-mute">Modul ringkas + latihan interaktif, dan kurikulum lengkap Fondasi → B2.</p>

      <Card accent="gold">
        <p className="text-sm text-mute">Kurikulum · {done}/{LESSONS.length} pelajaran selesai</p>
        <ProgressBar value={done / LESSONS.length} className="my-2" />
        {next ? (
          <>
            <p className="font-display text-lg font-extrabold">{next.title}</p>
            <p className="mb-3 text-sm text-mute">
              {phaseName(next.phase)} · {lessonStat(next, lessons).any ? `nilai ${Math.round(lessonStat(next, lessons).avg * 100)}%, butuh 80%` : 'belum dimulai'}
            </p>
            <div className="flex gap-2">
              <Button variant="primary" className="flex-1" onClick={() => push({ name: 'lesson', id: next.id })}>
                Lanjutkan pelajaran
              </Button>
              <Button onClick={() => push({ name: 'curriculum' })}>Semua</Button>
            </div>
          </>
        ) : (
          <p className="font-semibold">Semua pelajaran selesai! 🎉</p>
        )}
      </Card>

      <h2 className="mb-2 mt-5 font-display text-lg font-extrabold">Modul ringkas</h2>
      <div className="mb-4 grid gap-2">
        {GRAMMAR_MODULES.map((m) => {
          const best = drills[m.id];
          return (
            <button key={m.id} onClick={() => push({ name: 'module', id: m.id })} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left">
              <span
                className={cx(
                  'grid h-11 w-11 flex-none place-items-center rounded-xl text-xs font-bold',
                  best !== undefined && best >= 0.8 ? 'bg-ok text-white' : 'bg-surface-2 text-mute',
                )}
              >
                {best !== undefined && best >= 0.8 ? <CheckCircle2 size={22} /> : m.level}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{m.title}</span>
                <span className="block truncate text-sm text-mute">
                  {m.subtitle} · {m.items.length} soal
                </span>
              </span>
              {best !== undefined && <span className="text-sm font-semibold text-mute">{Math.round(best * 100)}%</span>}
            </button>
          );
        })}
      </div>

      <h2 className="mb-2 font-display text-lg font-extrabold">Latihan cepat</h2>
      <Tile icon={<ListOrdered />} title="Konjugasi Präsens" text="Ketik bentuk kata kerja untuk ich, du, er, wir…" onClick={() => push({ name: 'conj' })} />
      <Tile icon={<ListChecks />} title="Kuis grammar" text={`${QUIZ.length} soal campuran A1–B2`} onClick={() => push({ name: 'quiz' })} />
      <Tile icon={<BookOpen />} title="Kurikulum lengkap" text="Materi + latihan per pelajaran (dari prototipe)" onClick={() => push({ name: 'curriculum' })} />
    </div>
  );
}
