import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { EXERCISES, LESSONS, MATERIALS, PHASES } from '../../data/artifact';
import type { Exercise, Lesson } from '../../data/types';
import { Button, Card, ProgressBar, ScreenHeader, cx } from '../../components/ui';
import { SpeakButton, useSpeak } from '../../components/Speak';
import { UmlautBar } from '../../components/UmlautBar';
import { fillSentence, matches, wordCount } from '../../lib/text';
import { lessonStat, phaseStat } from '../../lib/progress';
import { speak } from '../../services/tts';
import { useStore } from '../../store/useStore';
import { useNav } from '../../store/nav';
import { WritingCorrection } from '../more/WritingCorrection';

/* ---------- Daftar pelajaran per fase ---------- */

export function CurriculumList() {
  const lessons = useStore((s) => s.lessons);
  const push = useNav((s) => s.push);
  return (
    <div>
      <ScreenHeader title="Kurikulum" subtitle="Lulus bila nilai latihan ≥ 80%" />
      {PHASES.map((p, pi) => {
        const st = phaseStat(p.id, lessons);
        const prev = pi > 0 ? phaseStat(PHASES[pi - 1].id, lessons) : null;
        return (
          <Card key={p.id}>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold">
                {p.name} <span className="text-sm font-semibold text-mute">· {p.time}</span>
              </h3>
              <span className="text-sm text-mute">
                {st.done}/{st.total}
              </span>
            </div>
            <ProgressBar value={st.done / st.total} className="my-2" />
            <p className="text-sm text-mute">Target: {p.target}</p>
            {prev && prev.done < prev.total && (
              <p className="mt-2 rounded-lg bg-soft px-3 py-2 text-sm">
                Disarankan menyelesaikan {PHASES[pi - 1].name} dulu ({prev.done}/{prev.total}).
              </p>
            )}
            <div className="mt-2">
              {LESSONS.filter((l) => l.phase === p.id).map((l, k) => {
                const s = lessonStat(l, lessons);
                return (
                  <button
                    key={l.id}
                    onClick={() => push({ name: 'lesson', id: l.id })}
                    className="flex min-h-13 w-full items-center gap-3 border-t border-line py-2.5 text-left"
                  >
                    <span
                      className={cx(
                        'grid h-8 w-8 flex-none place-items-center rounded-full border-2 text-xs font-bold',
                        s.done ? 'border-ok bg-ok text-white' : s.any ? 'border-gold' : 'border-line text-mute',
                      )}
                    >
                      {s.done ? <Check size={16} /> : k + 1}
                    </span>
                    <span className="flex-1 font-medium">{l.title}</span>
                    {s.any && <span className="text-sm text-mute">{Math.round(s.avg * 100)}%</span>}
                  </button>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ---------- Satu pelajaran: materi + latihan ---------- */

const DE_RX =
  /[äöüß]|\b(ich|du|er|wir|ihr|Sie|der|die|das|den|dem|des|ein|eine|einen|einem|ist|bin|bist|sind|habe|hat|haben|nicht|kein|keine|und|mit|zu|auf|wird|wurde|kann|muss|möchte|würde|hätte|wäre|Wie|Was|Wo|Woher|Ich)\b/;
const ID_RX =
  /\b(saya|kamu|yang|untuk|dengan|adalah|ini|itu|dia|kami|mereka|tidak|sama|selamat|apa|bisa|tolong|dari|berasal|tinggal|berumur|terima|kasih|sampai|jumpa|pagi|malam|siang|kabar|maaf|permisi|pakai|atau|sebelum|setelah|walaupun|ketika|jika|agar|sejak|selama|semakin|baik|bukan|entah|tentu|lebih)\b/i;
const ICON =
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';

/** Tambahkan tombol dengar ke sel tabel/teks berbahasa Jerman di materi HTML (logika dari prototipe). */
function decorate(root: HTMLElement, rate: number) {
  const add = (host: Element, text: string, after?: Element) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'say-inline';
    b.setAttribute('aria-label', 'Dengar pelafalan');
    b.innerHTML = ICON;
    b.onclick = (e) => {
      e.stopPropagation();
      speak(text, rate);
    };
    if (after) after.after(b);
    else host.append(b);
  };
  root.querySelectorAll('table').forEach((t) => {
    const hs = [...t.querySelectorAll('th')].map((h) => h.textContent?.trim() ?? '');
    t.querySelectorAll('tbody tr').forEach((tr) =>
      [...(tr as HTMLTableRowElement).cells].forEach((td, i) => {
        const tx = td.textContent?.trim() ?? '';
        const h = hs[i] || '';
        if (!tx || tx.length > 90) return;
        const force = /^(Jerman|Contoh|Infinitif|Präteritum)/.test(h);
        if (force || (DE_RX.test(tx) && !ID_RX.test(tx) && !/^(Kata|Level|Waktu|Jenis|Kasus)/.test(h)))
          add(td, tx.replace(/\s*\([^)]*\)/g, ''));
      }),
    );
  });
  root.querySelectorAll('li em, p em').forEach((e) => {
    const tx = e.textContent?.trim() ?? '';
    if (tx.split(' ').length < 2 || ID_RX.test(tx)) return;
    add(e, tx, e);
  });
}

export function LessonView({ id }: { id: string }) {
  const l = LESSONS.find((x) => x.id === id)!;
  const lessons = useStore((s) => s.lessons);
  const rate = useStore((s) => s.settings.rate);
  const push = useNav((s) => s.push);
  const back = useNav((s) => s.back);
  const ref = useRef<HTMLDivElement>(null);
  const s = lessonStat(l, lessons);
  const idx = LESSONS.indexOf(l);
  const next = LESSONS[idx + 1];

  const html = l.materials
    .map((k) => {
      const body = MATERIALS[k] ?? '';
      return l.materials.length > 1 ? `<h3>${k.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</h3>${body}` : body;
    })
    .join('');

  useEffect(() => {
    if (ref.current) decorate(ref.current, rate);
  }, [html, rate]);

  return (
    <div>
      <ScreenHeader title={l.title} subtitle={PHASES.find((p) => p.id === l.phase)?.name} />
      <Card>
        <div ref={ref} className="prose-mat" dangerouslySetInnerHTML={{ __html: html }} />
      </Card>
      {l.exercises.map((x) => (
        <ExerciseCard key={x} lesson={l} exId={x} ex={EXERCISES[x]} />
      ))}
      {s.done && (
        <div className="mb-3 rounded-2xl border border-ok bg-ok/10 p-4">
          <p className="font-semibold">Pelajaran selesai · {Math.round(s.avg * 100)}%</p>
          {next && (
            <Button
              variant="primary"
              className="mt-3"
              onClick={() => {
                back();
                push({ name: 'lesson', id: next.id });
              }}
            >
              Lanjut: {next.title}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Latihan pelajaran ---------- */

function ExerciseCard({ lesson, exId, ex }: { lesson: Lesson; exId: string; ex: Exercise }) {
  const best = useStore((s) => s.lessons[lesson.id]?.[exId]);
  return (
    <Card accent="red">
      <h3 className="font-display text-lg font-extrabold">{ex.t}</h3>
      {ex.note && <p className="text-sm text-mute">{ex.note}</p>}
      {typeof best === 'number' && ex.type !== 'write' && <p className="text-sm text-mute">Nilai terbaik: {Math.round(best * 100)}%</p>}
      {ex.type === 'fill' && <FillExercise lesson={lesson} exId={exId} items={ex.items} />}
      {ex.type === 'choice' && <ChoiceExercise lesson={lesson} exId={exId} ex={ex} />}
      {ex.type === 'self' && <SelfExercise lesson={lesson} exId={exId} items={ex.items} />}
      {ex.type === 'write' && <WriteExercise exId={exId} ex={ex} />}
    </Card>
  );
}

function FillExercise({ lesson, exId, items }: { lesson: Lesson; exId: string; items: [string, string][] }) {
  const [values, setValues] = useState<string[]>(() => items.map(() => ''));
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [overrides, setOverrides] = useState<Set<number>>(new Set());
  const [focus, setFocus] = useState(0);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focusRef = useRef<HTMLInputElement | null>(null);
  const recordLesson = useStore((s) => s.recordLesson);
  const recordMistake = useStore((s) => s.recordMistake);

  const score = (res: boolean[]) => {
    const ok = res.filter(Boolean).length;
    recordLesson(lesson.id, exId, ok / res.length);
  };

  const check = () => {
    const res = items.map(([, a], i) => matches(values[i], a));
    setChecked(res);
    setOverrides(new Set());
    res.forEach((ok, i) => {
      if (!ok) {
        const ans = items[i][1].split('|')[0];
        recordMistake({ key: `les:${exId}:${i}`, kind: 'grammar', prompt: items[i][0], answer: ans, speak: fillSentence(items[i][0], ans) });
      }
    });
    score(res);
  };

  const final = checked?.map((v, i) => v || overrides.has(i));
  const ok = final?.filter(Boolean).length ?? 0;
  focusRef.current = refs.current[focus] ?? null;

  return (
    <div>
      {items.map(([q, a], i) => {
        const acc = a.split('|');
        const good = final?.[i];
        return (
          <div key={i} className="border-t border-dashed border-line py-3 first:border-t-0">
            <p className="mb-1.5 font-medium">
              {i + 1}. {q}
            </p>
            <input
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={values[i]}
              onFocus={() => setFocus(i)}
              onChange={(e) => setValues((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label={`Jawaban ${i + 1}`}
              className={cx(
                'min-h-11 w-full rounded-xl border bg-bg px-3 text-[16px] outline-none',
                acc[0].length < 16 && 'max-w-64',
                good === undefined ? 'border-line focus:border-ink' : good ? 'border-ok bg-ok/10' : 'border-bad bg-bad/10',
              )}
            />
            {good !== undefined && (
              <p className={cx('mt-1 flex flex-wrap items-center gap-1 text-sm', good ? 'text-ok' : 'text-bad')}>
                {good ? 'Benar' : `Jawaban: ${acc[0]}`}
                <SpeakButton text={fillSentence(q, acc[0])} size="sm" />
                {!good && values[i].trim() && acc[0].length > 14 && (
                  <Button
                    size="sm"
                    onClick={() => {
                      const o = new Set(overrides).add(i);
                      setOverrides(o);
                      score(checked!.map((v, j) => v || o.has(j)));
                    }}
                  >
                    Jawabanku juga benar
                  </Button>
                )}
              </p>
            )}
          </div>
        );
      })}
      <UmlautBar
        target={focusRef}
        onChange={(v) => setValues((vals) => vals.map((x, j) => (j === focus ? v : x)))}
        compact
      />
      <div className="flex gap-2">
        <Button variant="primary" className="flex-1" onClick={check}>
          Periksa jawaban
        </Button>
        <Button
          onClick={() => {
            setValues(items.map(() => ''));
            setChecked(null);
          }}
        >
          Ulangi
        </Button>
      </div>
      {final && (
        <p className="mt-3 font-semibold">
          Benar {ok} dari {items.length} ({Math.round((ok / items.length) * 100)}%) {ok / items.length >= 0.8 ? '· lulus' : '· minimal 80% untuk lulus'}
        </p>
      )}
    </div>
  );
}

function ChoiceExercise({ lesson, exId, ex }: { lesson: Lesson; exId: string; ex: Extract<Exercise, { type: 'choice' }> }) {
  const [picked, setPicked] = useState<(string | null)[]>(() => ex.items.map(() => null));
  const [round, setRound] = useState(0);
  const recordLesson = useStore((s) => s.recordLesson);
  const recordMistake = useStore((s) => s.recordMistake);
  const say = useSpeak();
  const answered = picked.filter((p) => p !== null).length;
  const ok = picked.filter((p, i) => p === ex.items[i][1]).length;

  const choose = (i: number, op: string) => {
    if (picked[i] !== null) return;
    const next = picked.map((p, j) => (j === i ? op : p));
    setPicked(next);
    const [q, ans] = ex.items[i];
    say(fillSentence(q, ans));
    if (op !== ans)
      recordMistake({
        key: `les:${exId}:${i}`,
        kind: 'grammar',
        prompt: q,
        answer: ans,
        speak: fillSentence(q, ans),
        options: ex.items[i][2] ?? ex.opts,
      });
    if (next.every((p) => p !== null)) recordLesson(lesson.id, exId, next.filter((p, j) => p === ex.items[j][1]).length / ex.items.length);
  };

  return (
    <div key={round}>
      {ex.items.map((it, i) => (
        <div key={i} className="border-t border-dashed border-line py-3 first:border-t-0">
          <p className="mb-1.5 font-medium">
            {i + 1}. {it[0]}
          </p>
          <div className="flex flex-wrap gap-2">
            {(it[2] ?? ex.opts).map((op) => {
              const st = picked[i] === null ? '' : op === it[1] ? 'ok' : op === picked[i] ? 'no' : '';
              return (
                <button
                  key={op}
                  onClick={() => choose(i, op)}
                  className={cx(
                    'min-h-11 min-w-16 rounded-xl border px-3 text-[16px] font-semibold',
                    st === '' && 'border-line bg-surface',
                    st === 'ok' && 'border-ok bg-ok/15',
                    st === 'no' && 'border-bad bg-bad/15',
                  )}
                >
                  {op}
                </button>
              );
            })}
            {picked[i] !== null && <SpeakButton text={fillSentence(it[0], it[1])} size="sm" />}
          </div>
        </div>
      ))}
      {answered === ex.items.length && (
        <p className="mt-2 font-semibold">
          Benar {ok} dari {ex.items.length} ({Math.round((ok / ex.items.length) * 100)}%)
        </p>
      )}
      <Button
        className="mt-2"
        onClick={() => {
          setPicked(ex.items.map(() => null));
          setRound((r) => r + 1);
        }}
      >
        Ulangi
      </Button>
    </div>
  );
}

function SelfExercise({ lesson, exId, items }: { lesson: Lesson; exId: string; items: [string, string][] }) {
  const [shown, setShown] = useState<boolean[]>(() => items.map(() => false));
  const [marks, setMarks] = useState<(boolean | null)[]>(() => items.map(() => null));
  const recordLesson = useStore((s) => s.recordLesson);
  const say = useSpeak();
  const n = marks.filter((m) => m !== null).length;
  const ok = marks.filter((m) => m === true).length;

  const mark = (i: number, g: boolean) => {
    if (marks[i] !== null) return;
    const next = marks.map((m, j) => (j === i ? g : m));
    setMarks(next);
    if (next.every((m) => m !== null)) recordLesson(lesson.id, exId, next.filter(Boolean).length / items.length);
  };

  return (
    <div>
      {items.map(([de, how], i) => (
        <div key={i} className="border-t border-dashed border-line py-3 first:border-t-0">
          <p className="flex items-center gap-1 text-lg font-semibold">
            <span className="flex-1">
              {i + 1}. {de}
            </span>
            <SpeakButton text={de} withSlow size="sm" />
          </p>
          {shown[i] && <p className="text-mute">Cara baca: {how}</p>}
          <div className="mt-1.5 flex flex-wrap gap-2">
            {!shown[i] ? (
              <Button
                size="sm"
                onClick={() => {
                  setShown((s) => s.map((x, j) => (j === i ? true : x)));
                  say(de);
                }}
              >
                Lihat cara baca
              </Button>
            ) : (
              <>
                <Button size="sm" variant={marks[i] === true ? 'primary' : 'secondary'} disabled={marks[i] !== null} onClick={() => mark(i, true)}>
                  Lafalku benar
                </Button>
                <Button size="sm" variant={marks[i] === false ? 'primary' : 'secondary'} disabled={marks[i] !== null} onClick={() => mark(i, false)}>
                  Masih salah
                </Button>
              </>
            )}
          </div>
        </div>
      ))}
      {n === items.length && (
        <p className="mt-2 font-semibold">
          Lafal benar {ok} dari {n}
        </p>
      )}
    </div>
  );
}

function WriteExercise({ exId, ex }: { exId: string; ex: Extract<Exercise, { type: 'write' }> }) {
  const draft = useStore((s) => s.drafts[exId] ?? '');
  const saveDraft = useStore((s) => s.saveDraft);
  const [text, setText] = useState(draft);
  const [showEx, setShowEx] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = setTimeout(() => saveDraft(exId, text), 600);
    return () => clearTimeout(t);
  }, [text, exId, saveDraft]);

  return (
    <div>
      <p className="my-2">{ex.task}</p>
      <textarea
        ref={ref}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Tulisanmu"
        className="min-h-40 w-full rounded-xl border border-line bg-bg p-3 text-[16px] leading-relaxed outline-none focus:border-ink"
      />
      <UmlautBar target={ref} onChange={setText} />
      <p className="mb-2 text-sm text-mute">{wordCount(text)} kata · tersimpan otomatis</p>
      <WritingCorrection text={text} task={ex.task} level={ex.lvl} />
      <Button className="mt-2" onClick={() => setShowEx((s) => !s)}>
        {showEx ? 'Sembunyikan contoh' : 'Lihat contoh jawaban'}
      </Button>
      {showEx && (
        <div className="mt-2 rounded-xl bg-soft p-3">
          <p>{ex.ex}</p>
          <SpeakButton text={ex.ex.split(/(?<=[.!?])\s+/)} size="sm" />
        </div>
      )}
    </div>
  );
}
