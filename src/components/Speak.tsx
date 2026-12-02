import { useEffect, useState } from 'react';
import { Snail, Square, Volume2 } from 'lucide-react';
import { isSpeaking, onSpeakingChange, speak, stop } from '../services/tts';
import { useStore } from '../store/useStore';
import { cx } from './ui';

/** Hook: fungsi bicara yang memakai kecepatan dari Pengaturan. */
export function useSpeak() {
  const rate = useStore((s) => s.settings.rate);
  const slowRate = useStore((s) => s.settings.slowRate);
  return (text: string | string[], slow = false) => speak(text, slow ? slowRate : rate);
}

/** Tombol dengar (normal) + opsional tombol pelan (siput). */
export function SpeakButton({
  text,
  withSlow = false,
  size = 'md',
  className,
}: {
  text: string | string[];
  withSlow?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const say = useSpeak();
  const box = size === 'sm' ? 'h-8 w-8' : 'h-11 w-11';
  const icon = size === 'sm' ? 17 : 22;
  return (
    <span className={cx('inline-flex flex-none items-center align-middle', className)}>
      <button
        type="button"
        aria-label="Dengar pelafalan"
        className={cx(box, 'grid place-items-center rounded-xl text-mute active:bg-line/60')}
        onClick={(e) => {
          e.stopPropagation();
          say(text);
        }}
      >
        <Volume2 size={icon} />
      </button>
      {withSlow && (
        <button
          type="button"
          aria-label="Dengar pelan"
          className={cx(box, 'grid place-items-center rounded-xl text-mute active:bg-line/60')}
          onClick={(e) => {
            e.stopPropagation();
            say(text, true);
          }}
        >
          <Snail size={icon} />
        </button>
      )}
    </span>
  );
}

/** Tombol melayang "Hentikan suara" saat TTS sedang berbicara. */
export function StopSpeechFab() {
  const [on, setOn] = useState(isSpeaking());
  useEffect(() => {
    const off = onSpeakingChange(setOn);
    return () => {
      off();
    };
  }, []);
  if (!on) return null;
  return (
    <button
      onClick={() => stop()}
      className="fixed right-4 z-30 flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-bg shadow-lg"
      style={{ bottom: 'calc(84px + env(safe-area-inset-bottom))' }}
    >
      <Square size={12} className="fill-red text-red" /> Hentikan suara
    </button>
  );
}
