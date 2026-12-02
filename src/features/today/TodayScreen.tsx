import { useMemo } from 'react';
import { AlertTriangle, BookOpen, Flame, Layers, NotebookPen, Sparkles } from 'lucide-react';
import { DECKS } from '../../data';
import { PHASES } from '../../data/artifact';
import { Button, Card, ProgressBar, Ring, cx } from '../../components/ui';
import { DAY_NAMES, DAY_SHORT, addDays, dayOfWeek, today } from '../../lib/date';
import { isDue } from '../../lib/srs';
import { lessonStat, nextLesson, phaseStat } from '../../lib/progress';
import { streakNow, todayLog, useStore } from '../../store/useStore';
import { useNav, type Route, type Tab } from '../../store/nav';

type Task = { key: string; text: string; dur: string; go?: [Tab, Route?] };

/** Checklist harian sesuai jadwal di prototipe (hari kerja / lembur / Sabtu / Minggu). */
function tasksFor(dow: number, lembur: boolean, nextTitle?: string, nextId?: string): Task[] {
  const lesson: [Tab, Route?] = nextId ? ['grammar', { name: 'lesson', id: nextId }] : ['grammar', { name: 'curriculum' }];
  if (dow === 6)
    return [
      { key: 'ulang', text: 'Ulang pelajaran minggu ini + kejar yang terlewat', dur: '1 jam', go: ['grammar', { name: 'curriculum' }] },
      { key: 'nicos', text: 'Tonton 2–3 episode Nicos Weg, catat kosakata baru', dur: '1 jam' },
      { key: 'bicara', text: 'Latihan bicara: tutor, tandem, atau Ngobrol', dur: '30–60 mnt', go: ['more', { name: 'chat' }] },
      { key: 'kartu', text: 'Kartu pintar: ulang semua kartu', dur: '20 mnt', go: ['vocab', { name: 'srs', deck: 'all' }] },
    ];
  if (dow === 0)
    return [
      { key: 'tes', text: 'Tes mingguan: kerjakan ulang latihan minggu ini', dur: '1 jam', go: ['grammar', { name: 'curriculum' }] },
      { key: 'tulis', text: 'Tulis 10–15 kalimat di Jurnal, lalu koreksi', dur: '30 mnt', go: ['more', { name: 'journal' }] },
      { key: 'santai', text: 'Santai: Easy German, lagu, atau serial Jerman', dur: '1 jam' },
      { key: 'kartu', text: 'Kartu pintar: ulang semua kartu', dur: '20 mnt', go: ['vocab', { name: 'srs', deck: 'all' }] },
    ];
  if (lembur)
    return [
      { key: 'kartu', text: 'Kartu pintar: ulang saja, tanpa kata baru', dur: '15–20 mnt', go: ['vocab', { name: 'srs', deck: 'all' }] },
      { key: 'audio', text: 'Podcast di perjalanan, cukup didengar', dur: '15 mnt' },
      { key: 'kuis', text: '10 soal der/die/das sebelum tidur', dur: '5–10 mnt', go: ['vocab', { name: 'gender' }] },
    ];
  return [
    { key: 'kartu', text: 'Kartu pintar: ulang + kata baru (setelah Subuh)', dur: '20 mnt', go: ['vocab', { name: 'srs', deck: 'all' }] },
    { key: 'audio', text: 'Audio Nicos Weg / podcast + shadowing di perjalanan', dur: '15–30 mnt' },
    { key: 'kuis', text: 'Kuis der/die/das atau konjugasi (istirahat siang)', dur: '10 mnt', go: ['vocab', { name: 'gender' }] },
    { key: 'grammar', text: nextTitle ? `Pelajaran: ${nextTitle}` : 'Ulang pelajaran yang nilainya terendah', dur: '45 mnt', go: lesson },
    { key: 'jurnal', text: 'Jurnal 3–5 kalimat sebelum tidur', dur: '10 mnt', go: ['more', { name: 'journal' }] },
  ];
}

export function TodayScreen() {
  const open = useNav((s) => s.open);
  const s = useStore();
  const d = today();
  const dow = dayOfWeek(d);
  const log = todayLog(s);
  const streak = streakNow(s);
  const lembur = !!s.lembur[d];
  const checks = s.checks[d] ?? {};
  const next = nextLesson(s.lessons);
  const tasks = tasksFor(dow, lembur, next?.title, next?.id);
  const doneTasks = tasks.filter((t) => checks[t.key]).length;
  const mistakeCount = Object.keys(s.mistakes).length;
  const goal = s.settings.dailyXpGoal;

  const due = useMemo(() => {
    const now = Date.now();
    return DECKS.all.filter((id) => isDue(s.cards[id], now)).length;
  }, [s.cards]);
  const newLeft = Math.max(0, s.settings.newPerDay - log.newCards);

  const week = Array.from({ length: 7 }, (_, i) => addDays(d, i - 6));

  return (
    <div>
      {/* Target harian */}
      <Card className="mb-3">
        <div className="flex items-center gap-4">
          <Ring value={log.xp / goal} size={84} stroke={8}>
            <div>
              <p className="font-display text-xl font-extrabold leading-none">{log.xp}</p>
              <p className="text-[11px] text-mute">/ {goal} XP</p>
            </div>
          </Ring>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-mute">
              {DAY_NAMES[dow]} · {dow === 0 || dow === 6 ? 'akhir pekan' : lembur ? 'hari lembur' : 'hari kerja'}
            </p>
            <p className="font-display text-lg font-extrabold leading-tight">
              {log.xp >= goal ? 'Target hari ini tercapai! 🎉' : `${goal - log.xp} XP lagi untuk target`}
            </p>
            <p className="text-sm text-mute">
              Kata baru {log.newCards}/{s.settings.newPerDay} · {log.reviews} ulasan
            </p>
          </div>
        </div>
        <div className="mt-3 flex justify-between">
          {week.map((w) => {
            const active = (s.days[w]?.xp ?? 0) > 0;
            const met = (s.days[w]?.xp ?? 0) >= goal;
            return (
              <div key={w} className="flex flex-col items-center gap-1">
                <span
                  className={cx(
                    'grid h-8 w-8 place-items-center rounded-full border-2 text-xs',
                    met ? 'border-ok bg-ok text-white' : active ? 'border-gold bg-soft' : 'border-line text-mute',
                    w === d && 'ring-2 ring-ink/30',
                  )}
                >
                  {active ? <Flame size={15} /> : ''}
                </span>
                <span className={cx('text-[11px]', w === d ? 'font-bold' : 'text-mute')}>{DAY_SHORT[dayOfWeek(w)]}</span>
              </div>
            );
          })}
        </div>
        <Button
          variant="primary"
          size="lg"
          block
          className="mt-4"
          onClick={() => open('vocab', { name: 'srs', deck: 'all' })}
        >
          <Layers size={20} />
          {due + Math.min(newLeft, 10) > 0 ? `Sesi 5 menit · ${due} ulasan + ${newLeft} baru` : 'Sesi kartu (semua beres!)'}
        </Button>
      </Card>

      {/* Aksi cepat */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <Quick
          onClick={() => open('vocab', { name: 'gender' })}
          icon={
            <span className="font-display text-xs font-extrabold">
              <span className="text-der">der</span> <span className="text-die">die</span> <span className="text-das">das</span>
            </span>
          }
          title="Gender cepat"
          text="10 kata"
        />
        <Quick
          onClick={() => open('more', { name: 'mistakes' })}
          icon={<AlertTriangle size={20} className={mistakeCount ? 'text-bad' : ''} />}
          title="Bank Kesalahan"
          text={mistakeCount ? `${mistakeCount} item untuk diulang` : 'Kosong 🎉'}
        />
        <Quick onClick={() => open('more', { name: 'journal' })} icon={<NotebookPen size={20} />} title="Jurnal" text={s.journal[d]?.trim() ? 'Sudah menulis ✓' : '3–5 kalimat'} />
        <Quick onClick={() => open('more', { name: 'chat' })} icon={<Sparkles size={20} />} title="Ngobrol" text="Latihan percakapan" />
      </div>

      {/* Pelajaran berikutnya */}
      <Card accent="gold">
        {next ? (
          <>
            <p className="text-sm text-mute">Lanjutkan belajar · {PHASES.find((p) => p.id === next.phase)?.name}</p>
            <p className="mb-1 font-display text-xl font-extrabold">{next.title}</p>
            {lessonStat(next, s.lessons).any && (
              <p className="mb-2 text-sm text-mute">Nilai sekarang {Math.round(lessonStat(next, s.lessons).avg * 100)}%, butuh 80% untuk lulus.</p>
            )}
            <Button variant="primary" onClick={() => open('grammar', { name: 'lesson', id: next.id })}>
              <BookOpen size={18} /> Buka pelajaran
            </Button>
          </>
        ) : (
          <p className="font-display text-xl font-extrabold">Semua pelajaran selesai! Lanjut ke berita, serial, dan persiapan Goethe B2.</p>
        )}
      </Card>

      {/* Checklist */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold">Checklist hari ini</h2>
          <span className="text-sm text-mute">
            {doneTasks}/{tasks.length}
          </span>
        </div>
        {dow > 0 && dow < 6 && (
          <label className="my-2 flex min-h-11 items-center gap-3">
            <input type="checkbox" checked={lembur} onChange={(e) => s.setLembur(e.target.checked)} className="h-5 w-5 accent-[var(--red)]" />
            Hari ini lembur sampai malam
          </label>
        )}
        <ProgressBar value={doneTasks / tasks.length} className="my-2" />
        {tasks.map((t) => {
          const on = !!checks[t.key];
          return (
            <div key={t.key} className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
              <button
                role="checkbox"
                aria-checked={on}
                aria-label={t.text}
                onClick={() => s.toggleCheck(t.key)}
                className={cx(
                  'grid h-10 w-10 flex-none place-items-center rounded-xl border-2 text-white',
                  on ? 'border-ok bg-ok' : 'border-line',
                )}
              >
                {on && '✓'}
              </button>
              <div className="min-w-0 flex-1">
                <p className={cx('font-medium leading-snug', on && 'text-mute line-through')}>{t.text}</p>
                <p className="text-sm text-mute">{t.dur}</p>
              </div>
              {t.go && (
                <Button size="sm" onClick={() => open(t.go![0], t.go![1])}>
                  Buka
                </Button>
              )}
            </div>
          );
        })}
      </Card>

      {/* Progres level */}
      <Card>
        <h2 className="mb-2 font-display text-lg font-extrabold">Progres level</h2>
        {PHASES.map((p) => {
          const st = phaseStat(p.id, s.lessons);
          return (
            <div key={p.id} className="my-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{p.name}</span>
                <span className="text-mute">
                  {st.done}/{st.total}
                </span>
              </div>
              <ProgressBar value={st.done / st.total} />
            </div>
          );
        })}
        <p className="mt-3 text-sm text-mute">
          🔥 Streak terbaik: {Math.max(s.bestStreak, streak)} hari · Total {s.xpTotal} XP
        </p>
      </Card>
    </div>
  );
}

function Quick({ icon, title, text, onClick }: { icon: React.ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex min-h-18 items-center gap-2.5 rounded-2xl border border-line bg-surface p-3 text-left">
      <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-surface-2">{icon}</span>
      <span className="min-w-0">
        <span className="block font-semibold leading-tight">{title}</span>
        <span className="block truncate text-xs text-mute">{text}</span>
      </span>
    </button>
  );
}
