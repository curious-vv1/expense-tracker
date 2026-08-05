import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { format, startOfMonth, subMonths } from 'date-fns';
import type { Expense } from '../types/expense';
import { CATEGORIES, CATEGORY_COLORS, type Category } from '../lib/categories';
import { formatCurrency } from '../lib/format';

interface Props {
  expenses: Expense[];
}

function currencyTick(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(value);
}

export default function Analytics({ expenses }: Props) {
  const { byCategory, byMonth, trend, totals } = useMemo(() => {
    // By category
    const catMap = new Map<Category, number>();
    for (const c of CATEGORIES) catMap.set(c, 0);
    for (const e of expenses) {
      catMap.set(e.category, (catMap.get(e.category) ?? 0) + e.amount);
    }
    const byCategory = Array.from(catMap.entries())
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

    // Last 6 months grouped by month + category (stacked bar)
    const monthKeys: string[] = [];
    const monthLabels: string[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = startOfMonth(subMonths(now, i));
      monthKeys.push(format(d, 'yyyy-MM'));
      monthLabels.push(format(d, 'MMM yy'));
    }
    const byMonth = monthKeys.map((_key, idx) => {
      const row: Record<string, string | number> = { month: monthLabels[idx] };
      for (const c of CATEGORIES) row[c] = 0;
      return row;
    });
    for (const e of expenses) {
      const key = format(startOfMonth(e.date), 'yyyy-MM');
      const idx = monthKeys.indexOf(key);
      if (idx >= 0) {
        byMonth[idx][e.category] =
          (byMonth[idx][e.category] as number) + e.amount;
      }
    }

    // Total-per-month trend line
    const trend = byMonth.map((row) => {
      const total = CATEGORIES.reduce(
        (sum, c) => sum + (row[c] as number),
        0,
      );
      return { month: row.month as string, total };
    });

    // Headline totals
    const totalAll = expenses.reduce((s, e) => s + e.amount, 0);
    const thisMonthKey = format(startOfMonth(now), 'yyyy-MM');
    const totalThisMonth = expenses
      .filter((e) => format(startOfMonth(e.date), 'yyyy-MM') === thisMonthKey)
      .reduce((s, e) => s + e.amount, 0);
    const topCategory = byCategory[0]?.name ?? '—';

    return {
      byCategory,
      byMonth,
      trend,
      totals: { totalAll, totalThisMonth, topCategory },
    };
  }, [expenses]);

  const activeCategories = CATEGORIES.filter((c) =>
    byCategory.some((d) => d.name === c),
  );

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total spent"
          value={formatCurrency(totals.totalAll)}
          delay={0}
        />
        <SummaryCard
          label="This month"
          value={formatCurrency(totals.totalThisMonth)}
          delay={80}
        />
        <SummaryCard label="Top category" value={totals.topCategory} delay={160} />
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pie chart: spending by category */}
        <ChartCard title="Spending by category" delay={80}>
          {byCategory.length === 0 ? (
            <EmptyState />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={byCategory}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={55}
                  paddingAngle={2}
                  stroke="#0b1020"
                  strokeWidth={2}
                >
                  {byCategory.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[entry.name as Category]}
                    />
                  ))}
                </Pie>
                <Tooltip {...darkTooltip} />
                <Legend {...legendStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Line chart: total trend over last 6 months */}
        <ChartCard title="Monthly total (last 6 months)" delay={160}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trend} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1c2340" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} tickFormatter={currencyTick} />
              <Tooltip {...darkTooltip} />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#a78bfa"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#a78bfa', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#c4b5fd' }}
                animationDuration={800}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Stacked bar: category breakdown by month */}
        <ChartCard
          title="Category breakdown by month"
          className="lg:col-span-2"
          delay={240}
        >
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={byMonth} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1c2340" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} tickFormatter={currencyTick} />
              <Tooltip {...darkTooltip} cursor={{ fill: 'rgba(148,163,184,0.06)' }} />
              <Legend {...legendStyle} />
              {activeCategories.map((c) => (
                <Bar
                  key={c}
                  dataKey={c}
                  stackId="cat"
                  fill={CATEGORY_COLORS[c]}
                  radius={[4, 4, 0, 0]}
                  animationDuration={800}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

const darkTooltip = {
  formatter: (v: number) => formatCurrency(v),
  contentStyle: {
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.08)',
    background: 'rgba(11,16,32,0.95)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
    color: '#e2e8f0',
  },
  itemStyle: { color: '#e2e8f0' },
  labelStyle: { color: '#94a3b8' },
} as const;

const legendStyle = {
  wrapperStyle: { color: '#cbd5e1', fontSize: 12 },
} as const;

function SummaryCard({
  label,
  value,
  delay = 0,
}: {
  label: string;
  value: string;
  delay?: number;
}) {
  return (
    <div
      className="card p-5 transition hover:-translate-y-0.5 hover:border-brand-500/30 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 truncate text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function ChartCard({
  title,
  children,
  className = '',
  delay = 0,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={`card p-4 sm:p-5 animate-fade-in-up ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <h3 className="mb-3 text-sm font-semibold text-slate-200">{title}</h3>
      {children}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-[300px] items-center justify-center text-sm text-slate-500">
      No data to display
    </div>
  );
}
