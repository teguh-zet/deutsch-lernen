/**
 * Integrasi Claude (opsional) untuk fitur Ngobrol, Koreksi tulisan, dan Contoh kalimat
 * — pengganti `claude.use('sample')` di prototipe artefak.
 *
 * Karena ini aplikasi pribadi tanpa server, permintaan dikirim langsung dari perangkat
 * memakai API key milikmu sendiri (disimpan lokal di perangkat, tidak pernah dikirim ke tempat lain).
 * Jangan bagikan build yang berisi key-mu. Untuk dipakai banyak orang, pindahkan panggilan ini ke backend.
 */
import type AnthropicType from '@anthropic-ai/sdk';

/** SDK dimuat saat dibutuhkan saja agar aplikasi tetap ringan saat dibuka. */
let sdk: Promise<typeof AnthropicType> | null = null;
const loadSdk = () => (sdk ??= import('@anthropic-ai/sdk').then((m) => m.default));

export const AI_MODELS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 (terbaik)' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 (cepat)' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (paling hemat)' },
] as const;
export const DEFAULT_AI_MODEL = 'claude-opus-5-5';

export interface AiConfig {
  apiKey: string;
  model: string;
}

export class AiError extends Error {
  constructor(
    message: string,
    public code: 'no_key' | 'auth' | 'rate_limited' | 'refusal' | 'network' | 'bad_output' | 'other',
  ) {
    super(message);
  }
}

type Msg = { role: 'user' | 'assistant'; content: string };

/** Model yang punya cadangan otomatis di server bila permintaan ditolak oleh pengaman. */
const SUPPORTS_SERVER_FALLBACK = new Set(['claude-opus-5-5', 'claude-sonnet-5-5']);

async function askJson<T>(cfg: AiConfig, system: string, messages: Msg[], schema: Record<string, unknown>): Promise<T> {
  if (!cfg.apiKey) throw new AiError('Masukkan API key Claude di Pengaturan untuk memakai fitur ini.', 'no_key');
  const Anthropic = await loadSdk();
  const client = new Anthropic({ apiKey: cfg.apiKey, dangerouslyAllowBrowser: true, maxRetries: 2 });
  try {
    const res = await client.beta.messages.create({
      model: cfg.model,
      max_tokens: 4000,
      system,
      messages,
      output_config: { effort: 'low', format: { type: 'json_schema', schema } },
      ...(SUPPORTS_SERVER_FALLBACK.has(cfg.model)
        ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
        : {}),
    });
    if (res.stop_reason === 'refusal') throw new AiError('Claude tidak bisa menjawab permintaan ini.', 'refusal');
    const text = res.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new AiError('Jawaban Claude tidak bisa dibaca. Coba lagi.', 'bad_output');
    }
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError)
      throw new AiError('API key tidak valid atau tidak punya akses.', 'auth');
    if (e instanceof Anthropic.RateLimitError) throw new AiError('Terlalu banyak permintaan. Coba lagi sebentar lagi.', 'rate_limited');
    if (e instanceof Anthropic.APIConnectionError) throw new AiError('Tidak ada koneksi internet.', 'network');
    if (e instanceof Anthropic.APIError) throw new AiError(`Gagal menghubungi Claude (${e.status ?? '?'}).`, 'other');
    throw new AiError('Gagal menghubungi Claude.', 'other');
  }
}

/* ---------- Koreksi tulisan ---------- */

export interface Correction {
  perbaikan: string;
  kesalahan: { salah: string; benar: string; alasan: string }[];
  bagus: string;
  saran: string;
  level: string;
}

export function correctText(cfg: AiConfig, text: string, task: string, level: string) {
  return askJson<Correction>(
    cfg,
    `Kamu tutor bahasa Jerman yang sabar untuk penutur bahasa Indonesia, target level ${level}. Periksa tulisan siswa. ` +
      'Tulis penjelasan dalam bahasa Indonesia yang singkat. "perbaikan" berisi teks lengkap siswa yang sudah dikoreksi (bahasa Jerman). ' +
      '"kesalahan" berisi daftar bagian yang salah, versi benarnya, dan alasan singkat. "bagus": satu kalimat tentang hal yang sudah bagus. ' +
      '"saran": satu tips konkret untuk tulisan berikutnya. "level": perkiraan level CEFR tulisan.',
    [{ role: 'user', content: `Tugas: ${task}\n\nTulisan siswa:\n${text}` }],
    {
      type: 'object',
      additionalProperties: false,
      required: ['perbaikan', 'kesalahan', 'bagus', 'saran', 'level'],
      properties: {
        perbaikan: { type: 'string' },
        kesalahan: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['salah', 'benar', 'alasan'],
            properties: { salah: { type: 'string' }, benar: { type: 'string' }, alasan: { type: 'string' } },
          },
        },
        bagus: { type: 'string' },
        saran: { type: 'string' },
        level: { type: 'string' },
      },
    },
  );
}

/* ---------- Contoh kalimat ---------- */

export interface ExampleSentence {
  de: string;
  id: string;
  catatan: string;
}

export async function makeExamples(cfg: AiConfig, word: string, meaning: string, level: string) {
  const r = await askJson<{ contoh: ExampleSentence[] }>(
    cfg,
    `Kamu guru bahasa Jerman untuk penutur bahasa Indonesia level ${level}. Buat 3 contoh kalimat bahasa Jerman yang alami dan sederhana sesuai level itu. ` +
      'Jika kata kerja, variasikan bentuknya (ich/du/er, Perfekt, atau dengan kata kerja modal). Jika kata benda, pakai artikel dan kasus yang benar. ' +
      'Sertakan terjemahan bahasa Indonesia dan catatan grammar yang sangat singkat dalam bahasa Indonesia.',
    [{ role: 'user', content: `Kata: "${word}" (arti: ${meaning})` }],
    {
      type: 'object',
      additionalProperties: false,
      required: ['contoh'],
      properties: {
        contoh: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['de', 'id', 'catatan'],
            properties: { de: { type: 'string' }, id: { type: 'string' }, catatan: { type: 'string' } },
          },
        },
      },
    },
  );
  return r.contoh.slice(0, 5);
}

/* ---------- Ngobrol ---------- */

export interface ChatTurn {
  jawab: string;
  arti: string;
  koreksi: string;
}

export function chatReply(cfg: AiConfig, level: string, topic: string, history: Msg[]) {
  const messages: Msg[] = history.length ? history : [{ role: 'user', content: 'Mulai percakapan dengan sapaan dan satu pertanyaan.' }];
  return askJson<ChatTurn>(
    cfg,
    `Kamu partner latihan percakapan bahasa Jerman yang ramah untuk penutur bahasa Indonesia di level ${level}. Topik: ${topic}. ` +
      'Pakai kosakata dan grammar yang sesuai level itu. Setiap giliran: "jawab" = balasanmu dalam bahasa Jerman, 1–3 kalimat pendek, diakhiri satu pertanyaan; ' +
      '"arti" = terjemahan balasanmu dalam bahasa Indonesia; "koreksi" = jika pesan siswa terakhir mengandung kesalahan, tulis versi yang benar dan alasan singkat dalam bahasa Indonesia, jika tidak ada kesalahan isi string kosong.',
    messages,
    {
      type: 'object',
      additionalProperties: false,
      required: ['jawab', 'arti', 'koreksi'],
      properties: { jawab: { type: 'string' }, arti: { type: 'string' }, koreksi: { type: 'string' } },
    },
  );
}
