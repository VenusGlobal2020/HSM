import { Search } from 'lucide-react';
import Card from './Card';
import { Spinner } from './Feedback';
import Pagination from './Pagination';

export default function ListShell({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  loading,
  page,
  totalPages,
  totalItems,
  itemLabel,
  onPageChange,
  children,
  toolbarExtra,
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-ink-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-ink-800">
        {typeof onSearchChange === 'function' && (
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full rounded-lg border border-ink-300 bg-white py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100"
            />
          </div>
        )}
        {toolbarExtra}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size={26} />
        </div>
      ) : (
        children
      )}

      {!loading && onPageChange && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          itemLabel={itemLabel}
          onChange={onPageChange}
        />
      )}
    </Card>
  );
}
