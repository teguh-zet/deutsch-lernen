import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNav } from '../store/nav';
import type { Article } from '../data/types';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  block?: boolean;
};

export function Button({ variant = 'secondary', size = 'md', block, className, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100',
        size === 'sm' && 'min-h-9 px-3 text-sm',
        size === 'md' && 'min-h-11 px-4 text-[15px]',
        size === 'lg' && 'min-h-13 px-5 text-base',
        variant === 'primary' && 'bg-ink text-bg',
        variant === 'secondary' && 'border border-line bg-surface text-ink',
        variant === 'ghost' && 'text-ink',
        variant === 'danger' && 'border border-bad text-bad',
        block && 'w-full',
        className,
      )}
    />
  );
}

export function Card({ children, className, accent }: { children: ReactNode; className?: string; accent?: 'gold' | 'red' }) {
  return (
    <div
      className={cx(
        'mb-3 rounded-2xl border border-line bg-surface p-4',
        accent === 'gold' && 'border-l-[5px] border-l-gold',
        accent === 'red' && 'border-t-[3px] border-t-red',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cx('h-2 overflow-hidden rounded bg-line', className)}>
      <div className="h-full rounded bg-gold transition-[width] duration-300" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

/** Cincin progres (target XP harian). */
export function Ring({ value, size = 64, stroke = 7, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={v >= 1 ? 'var(--ok)' : 'var(--gold)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={cx('flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1', className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cx(
            'min-h-9 flex-1 whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition',
            o.value === value ? 'bg-ink text-bg' : 'text-mute',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Chip({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'min-h-9 flex-none whitespace-nowrap rounded-full border px-3 text-sm font-semibold transition',
        active ? 'border-ink bg-ink text-bg' : 'border-line bg-surface text-mute',
      )}
    >
      {children}
    </button>
  );
}

/** Judul layar turunan dengan tombol kembali. */
export function ScreenHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  const back = useNav((s) => s.back);
  return (
    <div className="mb-3 flex items-center gap-2">
      <button onClick={back} aria-label="Kembali" className="-ml-2 grid h-11 w-11 flex-none place-items-center rounded-xl text-ink">
        <ChevronLeft size={26} />
      </button>
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-[22px] font-extrabold leading-tight">{title}</h1>
        {subtitle && <p className="truncate text-sm text-mute">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export const articleColor: Record<Article, string> = { der: 'text-der', die: 'text-die', das: 'text-das' };
export const articleBorder: Record<Article, string> = { der: 'border-der', die: 'border-die', das: 'border-das' };
export const articleBg: Record<Article, string> = { der: 'bg-der', die: 'bg-die', das: 'bg-das' };

/** Kata benda dengan artikel berwarna (biru der · merah die · hijau das). */
export function ArticleWord({ article, word, className }: { article: Article; word: string; className?: string }) {
  return (
    <span className={cx(articleColor[article], className)}>
      <span className="font-extrabold">{article}</span> {word}
    </span>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-6 text-center">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm text-mute">{children}</div>}
    </div>
  );
}

export function Feedback({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div
      className={cx(
        'animate-pop mt-3 rounded-xl border p-3 text-[15px]',
        ok ? 'border-ok bg-ok/10' : 'border-bad bg-bad/10',
      )}
      aria-live="polite"
    >
      {children}
    </div>
  );
}
