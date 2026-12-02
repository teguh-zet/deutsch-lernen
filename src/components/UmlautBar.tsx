import type { RefObject } from 'react';

const CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

/**
 * Baris tombol cepat untuk mengetik karakter Jerman di HP.
 * Menyisipkan karakter di posisi kursor input/textarea yang dirujuk, lalu memanggil onChange.
 */
export function UmlautBar({
  target,
  onChange,
  compact,
}: {
  target: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  compact?: boolean;
}) {
  const insert = (ch: string) => {
    const el = target.current;
    if (!el) return;
    const s = el.selectionStart ?? el.value.length;
    const e = el.selectionEnd ?? s;
    const v = el.value.slice(0, s) + ch + el.value.slice(e);
    onChange(v);
    requestAnimationFrame(() => {
      el.focus();
      try {
        el.setSelectionRange(s + 1, s + 1);
      } catch {
        /* jenis input tertentu tidak mendukung */
      }
    });
  };
  return (
    <div className="my-2 flex flex-wrap gap-1.5" aria-label="Huruf khusus Jerman">
      {(compact ? CHARS.slice(0, 4) : CHARS).map((ch) => (
        <button
          key={ch}
          type="button"
          // cegah input kehilangan fokus (keyboard HP tetap terbuka)
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => insert(ch)}
          className="h-10 min-w-11 rounded-lg border border-line bg-surface text-[17px] font-semibold active:bg-line"
        >
          {ch}
        </button>
      ))}
    </div>
  );
}
