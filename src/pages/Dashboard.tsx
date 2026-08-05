import { useExpenses } from '../hooks/useExpenses';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import Analytics from '../components/Analytics';

export default function Dashboard() {
  const { expenses, loading, error, addExpense, removeExpense } = useExpenses();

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
          <Analytics expenses={expenses} />
          <ExpenseList expenses={expenses} onDelete={removeExpense} />
        </>
      )}
    </div>
  );
}
