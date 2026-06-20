import clsx from 'clsx';

const variants = {
  neutral: 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300',
  accent: 'bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-300',
  success: 'bg-success-500/10 text-success-600 dark:text-green-300',
  danger: 'bg-danger-500/10 text-danger-600 dark:text-red-300',
  info: 'bg-info-500/10 text-info-600 dark:text-sky-300',
};

export default function Badge({ children, variant = 'neutral', className }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function CaseTag({ children, className }) {
  return (
    <span
      className={clsx(
        'case-tag inline-flex items-center rounded-md border border-ink-200 bg-ink-50 px-2 py-1 text-xs font-semibold text-ink-700 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200',
        className
      )}
    >
      {children}
    </span>
  );
}
