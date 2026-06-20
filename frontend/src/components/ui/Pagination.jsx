import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

export default function Pagination({ page, totalPages, onChange, totalItems, itemLabel = 'records' }) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-200 px-4 py-3.5 sm:flex-row dark:border-ink-800">
      {typeof totalItems === 'number' && (
        <p className="text-xs text-ink-500 dark:text-ink-400">
          Page <span className="font-medium text-ink-700 dark:text-ink-200">{page}</span> of{' '}
          <span className="font-medium text-ink-700 dark:text-ink-200">{totalPages}</span> &middot;{' '}
          {totalItems} {itemLabel}
        </p>
      )}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          icon={ChevronLeft}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Prev
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
