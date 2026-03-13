import clsx from 'clsx';

type StatusPillProps = {
  label: string;
  tone?: 'neutral' | 'warning' | 'critical' | 'success' | 'active';
};

const toneClasses: Record<NonNullable<StatusPillProps['tone']>, string> = {
  neutral: 'border border-[var(--color-gray-200)] bg-[var(--color-gray-50)] text-[var(--color-gray-700)]',
  warning: 'border border-[var(--color-warning-base)]/20 bg-[var(--color-warning-bg)] text-[#9a6700]',
  critical: 'border border-[var(--color-error-base)]/20 bg-[var(--color-error-bg)] text-[#b42318]',
  success: 'border border-[var(--color-success-base)]/20 bg-[var(--color-success-bg)] text-[#067647]',
  active: 'border border-[var(--color-primary-base)]/15 bg-[var(--color-primary-base)]/10 text-[var(--color-primary-hover)]',
};

export function StatusPill({ label, tone = 'neutral' }: StatusPillProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]',
        toneClasses[tone],
      )}
    >
      {label}
    </span>
  );
}
