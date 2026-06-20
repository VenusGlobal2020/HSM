import clsx from 'clsx';

export default function Card({ children, className, accent = false, ...props }) {
  return (
    <div
      className={clsx(
        'rounded-xl border bg-white shadow-sm dark:bg-ink-900',
        accent ? 'border-l-4 border-l-accent-500 border-y-ink-200 border-r-ink-200 dark:border-y-ink-800 dark:border-r-ink-800' : 'border-ink-200 dark:border-ink-800',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
