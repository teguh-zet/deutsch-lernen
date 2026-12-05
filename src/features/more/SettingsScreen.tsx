import { useEffect, useRef, useState } from 'react';
import { Download, ShieldCheck, Upload, Volume2 } from 'lucide-react';
import { Button, Card, ScreenHeader, Segmented } from '../../components/ui';
import { useSpeak } from '../../components/Speak';
import { exportBackup, readJsonFile } from '../../services/backup';
import { hasGermanVoice, openInstallVoice } from '../../services/tts';
import { AI_MODELS } from '../../services/ai';
import { isNative } from '../../services/platform';
import { useStore, type ThemePref } from '../../store/useStore';

export function SettingsScreen() {
  const settings = useStore((s) => s.settings);
  const update = useStore((s) => s.updateSettings);
  const exportData = useStore((s) => s.exportData);
  const importData = useStore((s) => s.importData);
  const resetAll = useStore((s) => s.resetAll);
  const say = useSpeak();
  const [voiceOk, setVoiceOk] = useState<boolean | null>(null);
  const [msg, setMsg] = useState('');
  const [keyDraft, setKeyDraft] = useState(settings.aiKey);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    hasGermanVoice().then(setVoiceOk);
  }, []);

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 3000);
  };

  return (
    <div>
      <ScreenHeader title="Pengaturan" />

      <Card>
        <h3 className="mb-3 font-display font-extrabold">Target harian</h3>
        <Stepper label="Target XP per hari" value={settings.dailyXpGoal} step={10} min={10} max={300} onChange={(v) => update({ dailyXpGoal: v })} />
        <Stepper label="Kata baru per hari" value={settings.newPerDay} step={1} min={0} max={40} onChange={(v) => update({ newPerDay: v })} />
        <p className="text-sm text-mute">Saran: 5–10 kata baru dan 30–50 XP (±10 menit) agar konsisten tanpa membebani.</p>
      </Card>

      <Card>
        <h3 className="mb-3 font-display font-extrabold">Suara (de-DE)</h3>
        {voiceOk === false && (
          <div className="mb-3 rounded-xl bg-soft p-3 text-sm">
            Suara bahasa Jerman belum terpasang di perangkat. {isNative() ? 'Pasang "Deutsch" di pengaturan Text-to-Speech.' : 'Pasang suara Jerman offline di pengaturan sistem (suara online tidak dipakai demi privasi).'}
            {isNative() && (
              <Button size="sm" className="mt-2" onClick={() => openInstallVoice()}>
                Pasang suara
              </Button>
            )}
          </div>
        )}
        <Slider label="Kecepatan normal" value={settings.rate} min={0.6} max={1.2} onChange={(v) => update({ rate: v })} />
        <Slider label="Kecepatan pelan (🐌)" value={settings.slowRate} min={0.4} max={0.9} onChange={(v) => update({ slowRate: v })} />
        <div className="mb-3 flex gap-2">
          <Button size="sm" onClick={() => say('Hallo! Ich heiße Teguh. Schön, dich kennenzulernen. Grüß Gott, schöne Grüße aus Köln.')}>
            <Volume2 size={16} /> Normal
          </Button>
          <Button size="sm" onClick={() => say('Über, schön, Mädchen, Straße, Frühstück.', true)}>
            <Volume2 size={16} /> Pelan (umlaut)
          </Button>
        </div>
        <Toggle label="Putar suara otomatis saat menjawab" checked={settings.autoSpeak} onChange={(v) => update({ autoSpeak: v })} />
        <Toggle label="Bacakan balasan Ngobrol otomatis" checked={settings.autoSpeakChat} onChange={(v) => update({ autoSpeakChat: v })} />
      </Card>

      <Card>
        <h3 className="mb-3 font-display font-extrabold">Tampilan</h3>
        <Segmented<ThemePref>
          value={settings.theme}
          onChange={(v) => update({ theme: v })}
          options={[
            { value: 'system', label: 'Ikuti sistem' },
            { value: 'light', label: 'Terang' },
            { value: 'dark', label: 'Gelap' },
          ]}
        />
      </Card>

      <Card accent={settings.aiKey ? 'red' : undefined}>
        <h3 className="mb-1 flex items-center gap-2 font-display font-extrabold">
          <ShieldCheck size={20} className={settings.aiKey ? 'text-bad' : 'text-ok'} /> Privasi
        </h3>
        {settings.aiKey ? (
          <p className="text-sm">
            <b>Claude aktif.</b> Hanya teks yang kamu kirim lewat tombol Ngobrol, Koreksi, atau Contoh kalimat yang dikirim ke Anthropic. Hapus API
            key di bawah untuk kembali ke mode 100% offline.
          </p>
        ) : (
          <p className="text-sm">
            <b>Mode offline penuh.</b> Progres, kartu, jurnal, dan pengaturan hanya tersimpan di perangkat ini. Aplikasi tidak memakai analitik,
            pelacak, iklan, maupun cadangan cloud otomatis, dan suara hanya memakai mesin TTS di perangkat.
          </p>
        )}
      </Card>

      <Card>
        <h3 className="mb-1 font-display font-extrabold">Claude (opsional)</h3>
        <p className="mb-3 text-sm text-mute">
          Untuk Ngobrol, Koreksi jurnal, dan Contoh kalimat. Masukkan API key dari console.anthropic.com. Key hanya disimpan di perangkat ini, tidak
          ikut dalam file cadangan, dan dipakai langsung dari HP ke API Anthropic (biaya sesuai pemakaianmu).
        </p>
        <input
          type="password"
          value={keyDraft}
          onChange={(e) => setKeyDraft(e.target.value)}
          placeholder="sk-ant-…"
          autoComplete="off"
          className="mb-2 min-h-12 w-full rounded-xl border border-line bg-bg px-3 outline-none focus:border-ink"
        />
        <select
          value={settings.aiModel}
          onChange={(e) => update({ aiModel: e.target.value })}
          className="mb-2 min-h-12 w-full rounded-xl border border-line bg-surface px-3"
          aria-label="Model Claude"
        >
          {AI_MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <Button
            variant="primary"
            onClick={() => {
              update({ aiKey: keyDraft.trim() });
              flash(keyDraft.trim() ? 'API key disimpan.' : 'API key dihapus.');
            }}
          >
            Simpan
          </Button>
          {settings.aiKey && (
            <Button
              onClick={() => {
                setKeyDraft('');
                update({ aiKey: '' });
                flash('API key dihapus.');
              }}
            >
              Hapus key
            </Button>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="mb-1 font-display font-extrabold">Data & cadangan</h3>
        <p className="mb-3 text-sm text-mute">Semua progres tersimpan lokal (IndexedDB). Buat cadangan sebelum ganti HP atau menghapus aplikasi.</p>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={async () => {
              const how = await exportBackup(exportData());
              flash(how === 'file' ? 'File cadangan diunduh.' : 'Pilih tempat menyimpan file cadangan.');
            }}
          >
            <Download size={16} /> Ekspor
          </Button>
          <Button onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Impor file
          </Button>
          <Button
            onClick={async () => {
              const raw = prompt('Tempel data cadangan (JSON):');
              if (!raw) return;
              try {
                flash(importData(JSON.parse(raw)) ? 'Data berhasil dipulihkan.' : 'Format data tidak dikenali.');
              } catch {
                flash('Teks bukan JSON yang valid.');
              }
            }}
          >
            Impor teks
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                flash(importData(await readJsonFile(f)) ? 'Data berhasil dipulihkan.' : 'Format file tidak dikenali.');
              } catch {
                flash('File tidak bisa dibaca.');
              }
              e.target.value = '';
            }}
          />
        </div>
        <Button
          variant="danger"
          className="mt-4"
          onClick={() => {
            if (confirm('Hapus SEMUA progres, kartu, jurnal, dan pengaturan? Tindakan ini tidak bisa dibatalkan.')) {
              resetAll();
              flash('Semua data dihapus.');
            }
          }}
        >
          Hapus semua data
        </Button>
      </Card>
      {msg && (
        <div className="fixed inset-x-4 z-40 rounded-xl bg-ink px-4 py-3 text-center text-sm font-semibold text-bg shadow-lg" style={{ bottom: 'calc(90px + env(safe-area-inset-bottom))' }}>
          {msg}
        </div>
      )}
      <p className="mt-4 text-center text-xs text-mute">Deutsch lernen · v1.0 · data hanya di perangkat ini</p>
    </div>
  );
}

function Stepper({ label, value, step, min, max, onChange }: { label: string; value: number; step: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <span>{label}</span>
      <div className="flex items-center gap-1">
        <Button size="sm" aria-label="Kurangi" onClick={() => onChange(Math.max(min, value - step))}>
          −
        </Button>
        <span className="w-10 text-center font-display text-lg font-extrabold">{value}</span>
        <Button size="sm" aria-label="Tambah" onClick={() => onChange(Math.min(max, value + step))}>
          +
        </Button>
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="mb-3 block">
      <span className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-mute">{value.toFixed(2)}×</span>
      </span>
      <input type="range" min={min} max={max} step={0.05} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--red)]" />
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[var(--red)]" />
      <span>{label}</span>
    </label>
  );
}
