import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CATEGORIES, type Category } from '../lib/categories';

interface FormValues {
  amount: number;
  category: Category;
  description: string;
  date: string; // yyyy-mm-dd
}

interface Props {
  onAdd: (input: {
    amount: number;
    category: Category;
    description: string;
    date: Date;
  }) => Promise<void>;
}

function todayStr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function ExpenseForm({ onAdd }: Props) {
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      category: 'Food',
      date: todayStr(),
      description: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      await onAdd({
        amount: Number(values.amount),
        category: values.category,
        description: values.description.trim(),
        date: new Date(values.date),
      });
      reset({
        amount: undefined,
        category: values.category,
        description: '',
        date: todayStr(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add expense');
    }
  }

  return (
    <div className="card p-5 animate-fade-in-up">
      <h2 className="text-base font-semibold text-white">Add expense</h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="lg:col-span-1">
          <label className="label">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            inputMode="decimal"
            className="input"
            {...register('amount', {
              required: 'Required',
              min: { value: 0.01, message: '> 0' },
              valueAsNumber: true,
            })}
          />
          {errors.amount && (
            <p className="mt-1 text-xs text-red-400">{errors.amount.message}</p>
          )}
        </div>

        <div className="lg:col-span-1">
          <label className="label">Category</label>
          <select
            className="input appearance-none"
            {...register('category', { required: true })}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-ink-800 text-slate-100">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <label className="label">Description</label>
          <input
            type="text"
            placeholder="Coffee with a friend"
            className="input"
            {...register('description')}
          />
        </div>

        <div className="lg:col-span-1">
          <label className="label">Date</label>
          <input type="date" className="input" {...register('date', { required: true })} />
        </div>

        {error && (
          <div className="sm:col-span-2 lg:col-span-5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300 animate-fade-in">
            {error}
          </div>
        )}

        <div className="sm:col-span-2 lg:col-span-5">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full sm:w-auto"
          >
            {isSubmitting ? 'Adding…' : 'Add expense'}
          </button>
        </div>
      </form>
    </div>
  );
}
