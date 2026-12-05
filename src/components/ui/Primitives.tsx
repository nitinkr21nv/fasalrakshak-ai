import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

export function PageBanner({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <section className="border-b border-white/10 bg-[#101810] pt-24 pb-10 text-[#F5F5ED] sm:pt-28 sm:pb-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4F45B]">
            {eyebrow}
          </p>
          <h1 className="mt-2.5 text-3xl font-bold leading-tight text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#F5F5ED]/80 sm:text-base">
            {description}
          </p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </section>
  );
}

export function StatusPill({
  tone = 'neutral',
  children,
}: {
  tone?: 'lime' | 'forest' | 'neutral' | 'caution' | 'danger';
  children: ReactNode;
}) {
  const cls =
    tone === 'lime'
      ? 'bg-[#D4F45B] text-[#101810]'
      : tone === 'forest'
        ? 'bg-[#183B29] text-[#F5F5ED]'
        : tone === 'caution'
          ? 'bg-amber-100 text-amber-950 border border-amber-300'
          : tone === 'danger'
            ? 'bg-red-100 text-red-900 border border-red-200'
            : 'bg-[#F5F5ED] text-[#101810] border border-[#D9DFCE]';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>
      {children}
    </span>
  );
}

export function LimeLink({
  to,
  children,
  className = '',
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#D4F45B] px-6 py-2.5 text-sm font-semibold text-[#101810] transition-transform fr-ease duration-200 hover:bg-[#c8eb43] active:scale-[0.98] ${className}`}
    >
      {children}
    </Link>
  );
}
