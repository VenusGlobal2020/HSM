import clsx from 'clsx';

const fieldBase =
  'w-full rounded-lg border border-ink-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition-colors focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 disabled:bg-ink-100 disabled:text-ink-400 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100 dark:placeholder:text-ink-500 dark:disabled:bg-ink-800';

export function Field({ label, hint, required, error, icon: Icon, children, className }) {
  return (
    <div className={clsx('space-y-1.5', className)}>
      {label && (
        <label className="flex items-center gap-1 text-sm font-medium text-ink-700 dark:text-ink-300">
          {Icon && <Icon size={14} className="text-ink-400" />}
          {label}
          {required && <span className="text-danger-500">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-400">{hint}</p>}
      {error && <p className="text-xs text-danger-500">{error}</p>}
    </div>
  );
}

export function Input({ className, error, ...props }) {
  return (
    <input
      className={clsx(fieldBase, error && 'border-danger-500 focus:ring-danger-500/20', className)}
      {...props}
    />
  );
}

export function Textarea({ className, error, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={clsx(fieldBase, 'resize-y', error && 'border-danger-500 focus:ring-danger-500/20', className)}
      {...props}
    />
  );
}

export function Select({ className, error, children, ...props }) {
  return (
    <select
      className={clsx(fieldBase, 'cursor-pointer', error && 'border-danger-500 focus:ring-danger-500/20', className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function InputField({ label, hint, required, error, icon, className, ...inputProps }) {
  return (
    <Field label={label} hint={hint} required={required} error={error} icon={icon} className={className}>
      <Input error={error} required={required} {...inputProps} />
    </Field>
  );
}
