import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

export function Spinner({ size = 20, className }) {
  return <Loader2 size={size} className={clsx('animate-spin text-accent-500', className)} />;
}

export function FullPageSpinner({ label = 'लोड हो रहा है...' }) {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-3 bg-paper-50 dark:bg-ink-950">
      <Spinner size={28} />
      <p className="text-sm text-ink-500 dark:text-ink-400">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-ink-300 bg-ink-50/50 px-6 py-14 text-center dark:border-ink-700 dark:bg-ink-900/40">
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-100 text-ink-400 dark:bg-ink-800">
          <Icon size={22} />
        </span>
      )}
      <div>
        <p className="font-display text-base font-semibold text-ink-700 dark:text-ink-200">{title}</p>
        {description && <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}
