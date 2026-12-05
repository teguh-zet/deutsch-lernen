/**
 * Text-to-Speech bahasa Jerman (de-DE).
 * - Di aplikasi native (Capacitor) memakai mesin TTS perangkat lewat plugin
 *   @capacitor-community/text-to-speech (WebView Android tidak mendukung speechSynthesis).
 * - Di browser/PWA memakai Web Speech API.
 */
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { isNative } from './platform';

type Listener = (speaking: boolean) => void;
const listeners = new Set<Listener>();
let speaking = false;
const setSpeaking = (v: boolean) => {
  speaking = v;
  listeners.forEach((l) => l(v));
};
export const onSpeakingChange = (l: Listener) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const isSpeaking = () => speaking;

const clean = (t: string) =>
  String(t || '')
    .replace(/…|___/g, ' ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

let germanVoice: SpeechSynthesisVoice | null | undefined;
/**
 * Privasi: hanya memakai suara yang berjalan DI PERANGKAT (localService = true).
 * Suara "online" (mis. "Google Deutsch" di Chrome desktop) mengirim teks ke server, jadi tidak dipakai.
 */
function pickVoice(): SpeechSynthesisVoice | null {
  if (germanVoice !== undefined && germanVoice !== null) return germanVoice;
  const voices = typeof speechSynthesis !== 'undefined' ? speechSynthesis.getVoices() : [];
  const de = voices.filter((v) => v.lang?.toLowerCase().startsWith('de') && v.localService);
  germanVoice = de.find((v) => /de-DE/i.test(v.lang)) ?? de[0] ?? null;
  return germanVoice;
}
if (typeof speechSynthesis !== 'undefined') {
  speechSynthesis.onvoiceschanged = () => {
    germanVoice = undefined;
    pickVoice();
  };
}

export async function speak(text: string | string[], rate = 0.95): Promise<void> {
  const lines = (Array.isArray(text) ? text : [text]).map(clean).filter(Boolean);
  if (!lines.length) return;
  await stop();
  setSpeaking(true);
  try {
    if (isNative()) {
      for (const line of lines) {
        await TextToSpeech.speak({ text: line, lang: 'de-DE', rate, pitch: 1, volume: 1, category: 'playback' });
      }
      setSpeaking(false);
      return;
    }
    if (typeof speechSynthesis === 'undefined') {
      setSpeaking(false);
      return;
    }
    const voice = pickVoice();
    // tanpa suara lokal: jangan bicara sama sekali (browser bisa memakai suara online sebagai default)
    if (!voice) {
      setSpeaking(false);
      return;
    }
    lines.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(line);
      u.lang = 'de-DE';
      u.rate = rate;
      if (voice) u.voice = voice;
      if (i === lines.length - 1) {
        u.onend = () => setSpeaking(false);
        u.onerror = () => setSpeaking(false);
      }
      speechSynthesis.speak(u);
    });
  } catch {
    setSpeaking(false);
  }
}

export async function stop(): Promise<void> {
  try {
    if (isNative()) await TextToSpeech.stop();
    else if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  } catch {
    /* abaikan */
  }
  setSpeaking(false);
}

/** Cek apakah suara bahasa Jerman tersedia di perangkat. */
export async function hasGermanVoice(): Promise<boolean> {
  try {
    if (isNative()) {
      const { languages } = await TextToSpeech.getSupportedLanguages();
      return languages.some((l) => l.toLowerCase().startsWith('de'));
    }
    return !!pickVoice();
  } catch {
    return false;
  }
}

export async function openInstallVoice(): Promise<void> {
  try {
    if (isNative()) await TextToSpeech.openInstall();
  } catch {
    /* hanya Android */
  }
}
