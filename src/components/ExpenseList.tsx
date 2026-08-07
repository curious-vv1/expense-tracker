import { format } from 'date-fns';
import type { Expense } from '../types/expense';
import { CATEGORY_COLORS } from '../lib/categories';
import { formatCurrency } from '../lib/format';

interface Props {
  expenses: Expense[];
  onDelete: (id: string) => void;
  filterLabel?: string | null;
  onClearFilter?: () => void;
}

export default function ExpenseList({
  expenses,
  onDelete,
  filterLabel,
  onClearFilter,
}: Props) {
  const filtered = Boolean(filterLabel);

  if (expenses.length === 0) {
    return (
      <div className="card animate-fade-in overflow-hidden">
        {filtered && (
          <FilterBar label={filterLabel!} onClear={onClearFilter} />
        )}
        <div className="p-10 text-center text-sm text-slate-400">
          {filtered
            ? 'No expenses on this day.'
            : 'No expenses yet. Add your first one above.'}
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden animate-fade-in-up">
      {filtered && <FilterBar label={filterLabel!} onClear={onClearFilter} />}
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-3">
        <h2 className="text-base font-semibold text-white">
          {filtered ? 'Expenses on this day' : 'Recent expenses'}
        </h2>
        <span className="text-xs text-slate-400">{expenses.length} shown</span>
      </div>
      <ul className="divide-y divide-white/5">
        {expenses.map((e, idx) => (
          <li
            key={e.id}
            className="group flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-white/[0.03] sm:px-5 animate-fade-in-up"
            style={{ animationDelay: `${Math.min(idx, 8) * 30}ms` }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/10"
                style={{ backgroundColor: CATEGORY_COLORS[e.category] }}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-medium text-slate-100">{e.category}</span>
                  <span className="text-xs text-slate-500">
                    {format(e.date, 'MMM d, yyyy')}
                  </span>
                </div>
                {e.description && (
                  <p className="truncate text-sm text-slate-400">{e.description}</p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="font-semibold text-slate-100">
                {formatCurrency(e.amount)}
              </span>
              <button
                onClick={() => onDelete(e.id)}
                className="rounded-md px-2 py-1 text-xs text-slate-400 opacity-70 transition hover:bg-red-500/10 hover:text-red-400 hover:opacity-100 group-hover:opacity-100"
                aria-label="Delete expense"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilterBar({
  label,
  onClear,
}: {
  label: string;
  onClear?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 bg-brand-500/5 px-5 py-2 animate-fade-in">
      <div className="flex items-center gap-2 text-xs">
        <span className="text-slate-400">Filtered to</span>
        <span className="rounded-md border border-brand-500/30 bg-brand-500/10 px-2 py-0.5 font-medium text-brand-400">
          {label}
        </span>
      </div>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-medium text-slate-400 hover:text-white"
        >
          Show all ×
        </button>
      )}
    </div>
  );
}
