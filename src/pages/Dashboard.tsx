import { useMemo, useState } from 'react';
import { format, startOfDay } from 'date-fns';
import { useExpenses } from '../hooks/useExpenses';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import Analytics from '../components/Analytics';

export default function Dashboard() {
  const { expenses, loading, error, addExpense, removeExpense } = useExpenses();

  // yyyy-MM-dd key of the day selected by clicking a bar. null = no filter.
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const visibleExpenses = useMemo(() => {
    if (!selectedDayKey) return expenses;
    return expenses.filter(
      (e) => format(startOfDay(e.date), 'yyyy-MM-dd') === selectedDayKey,
    );
  }, [expenses, selectedDayKey]);

  const selectedDayLabel = useMemo(() => {
    if (!selectedDayKey) return null;
    // Parse yyyy-MM-dd as a local date (avoid UTC drift)
    const [y, m, d] = selectedDayKey.split('-').map(Number);
    return format(new Date(y, m - 1, d), 'd MMM yyyy');
  }, [selectedDayKey]);

  return (
    <div className="space-y-6">
      <ExpenseForm onAdd={addExpense} />

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300 animate-fade-in">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card p-10 text-center text-sm text-slate-400">
          <span className="animate-pulse">Loading your expenses…</span>
        </div>
      ) : (
        <>
          <Analytics
            expenses={expenses}
            selectedDayKey={selectedDayKey}
            onDaySelect={setSelectedDayKey}
          />
          <ExpenseList
            expenses={visibleExpenses}
            onDelete={removeExpense}
            filterLabel={selectedDayLabel}
            onClearFilter={
              selectedDayKey ? () => setSelectedDayKey(null) : undefined
            }
          />
        </>
      )}
    </div>
  );
}
