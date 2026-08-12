import { useMemo, useState } from 'react';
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
import {
  differenceInCalendarDays,
  format,
  startOfDay,
  startOfMonth,
  subDays,
  subMonths,
} from 'date-fns';
import type { Expense } from '../types/expense';
import { CATEGORIES, CATEGORY_COLORS, type Category } from '../lib/categories';
import { formatCurrency } from '../lib/format';

interface Props {
  expenses: Expense[];
  selectedDayKey?: string | null;
  onDaySelect?: (dayKey: string | null) => void;
}

function currencyTick(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(value);
}

// Min horizontal width per daily bar — keeps only ~4 visible on phones,
// forcing the chart to scroll for the rest.
const BAR_WIDTH_PX = 68;

type PieRange = 'today' | '7d' | '30d' | 'all';
const PIE_RANGES: { key: PieRange; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7d' },
  { key: '30d', label: '30d' },
  { key: 'all', label: 'All' },
];

function filterExpensesByRange(expenses: Expense[], range: PieRange): Expense[] {
  if (range === 'all') return expenses;
  const now = new Date();
  let cutoff: Date;
  if (range === 'today') cutoff = startOfDay(now);
  else if (range === '7d') cutoff = subDays(startOfDay(now), 6); // includes today
  else cutoff = subDays(startOfDay(now), 29); // 30d = last 30 days incl. today
  return expenses.filter((e) => e.date >= cutoff);
}

export default function Analytics({
  expenses,
  selectedDayKey = null,
  onDaySelect,
}: Props) {
  const [pieRange, setPieRange] = useState<PieRange>('30d');
  // Categories the user has hidden from the pie chart. Toggling recomputes
  // both the slices and the displayed total.
  const [hiddenPieCats, setHiddenPieCats] = useState<Set<Category>>(new Set());

  const togglePieCategory = (cat: Category) => {
    setHiddenPieCats((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };
  const resetPieCategories = () => setHiddenPieCats(new Set());

  const pieCategoryData = useMemo(() => {
    const filtered = filterExpensesByRange(expenses, pieRange);
    const catMap = new Map<Category, number>();
    for (const c of CATEGORIES) catMap.set(c, 0);
    for (const e of filtered) {
      catMap.set(e.category, (catMap.get(e.category) ?? 0) + e.amount);
    }
    // Full list (before hide filter) — used for the toggle legend so users
    // can un-hide anything.
    const allItems = Array.from(catMap.entries())
      .map(([name, value]) => ({ name: name as Category, value }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
    return { allItems };
  }, [expenses, pieRange]);

  // Visible slices + recomputed total after applying the hidden set.
  const visiblePie = useMemo(() => {
    const items = pieCategoryData.allItems.filter(
      (d) => !hiddenPieCats.has(d.name),
    );
    const total = items.reduce((s, d) => s + d.value, 0);
    return { items, total };
  }, [pieCategoryData.allItems, hiddenPieCats]);

  const { byCategory, byDay, trend, totals } = useMemo(() => {
    // By category (unfiltered — used for stacked-bar active-category list and Top category)
    const catMap = new Map<Category, number>();
    for (const c of CATEGORIES) catMap.set(c, 0);
    for (const e of expenses) {
      catMap.set(e.category, (catMap.get(e.category) ?? 0) + e.amount);
    }
    const byCategory = Array.from(catMap.entries())
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

    const now = new Date();
    const today = startOfDay(now);

    // Build the daily range: from the earliest expense (or 6 days ago,
    // whichever is earlier) up to today. Cap at 90 days so it never blows up.
    let earliest = subDays(today, 6);
    for (const e of expenses) {
      const d = startOfDay(e.date);
      if (d < earliest) earliest = d;
    }
    const spanDays = Math.min(differenceInCalendarDays(today, earliest) + 1, 90);
    const dayKeys: string[] = [];
    const dayLabels: string[] = [];
    for (let i = spanDays - 1; i >= 0; i--) {
      const d = subDays(today, i);
      dayKeys.push(format(d, 'yyyy-MM-dd'));
      dayLabels.push(format(d, 'd MMM'));
    }
    const byDay = dayKeys.map((key, idx) => {
      const row: Record<string, string | number> = {
        day: dayLabels[idx],
        dayKey: key,
      };
      for (const c of CATEGORIES) row[c] = 0;
      return row;
    });
    for (const e of expenses) {
      const key = format(startOfDay(e.date), 'yyyy-MM-dd');
      const idx = dayKeys.indexOf(key);
      if (idx >= 0) {
        byDay[idx][e.category] = (byDay[idx][e.category] as number) + e.amount;
      }
    }

    // Total-per-month trend line (kept — the daily one would be too noisy)
    const monthKeys: string[] = [];
    const monthLabels: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = startOfMonth(subMonths(now, i));
      monthKeys.push(format(d, 'yyyy-MM'));
      monthLabels.push(format(d, 'MMM yy'));
    }
    const monthlyTotals = monthKeys.map((_k, i) => ({
      month: monthLabels[i],
      total: 0,
    }));
    for (const e of expenses) {
      const key = format(startOfMonth(e.date), 'yyyy-MM');
      const idx = monthKeys.indexOf(key);
      if (idx >= 0) monthlyTotals[idx].total += e.amount;
    }
    const trend = monthlyTotals;

    // Headline totals
    const totalAll = expenses.reduce((s, e) => s + e.amount, 0);
    const thisMonthKey = format(startOfMonth(now), 'yyyy-MM');
    const totalThisMonth = expenses
      .filter((e) => format(startOfMonth(e.date), 'yyyy-MM') === thisMonthKey)
      .reduce((s, e) => s + e.amount, 0);
    const topCategory = byCategory[0]?.name ?? '—';

    return {
      byCategory,
      byDay,
      trend,
      totals: { totalAll, totalThisMonth, topCategory },
    };
  }, [expenses]);

  const activeCategories = CATEGORIES.filter((c) =>
    byCategory.some((d) => d.name === c),
  );

  // Total scrollable width for the daily chart. Ensures 3-4 bars visible on
  // phones and forces horizontal scroll when more days are present.
  const dailyChartWidth = Math.max(byDay.length * BAR_WIDTH_PX, 320);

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
        <ChartCard
          title="Spending by category"
          delay={80}
          headerRight={
            <RangeToggle
              value={pieRange}
              onChange={setPieRange}
              options={PIE_RANGES}
            />
          }
        >
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-xs text-slate-500">
              {rangeSubtitle(pieRange)}
              {hiddenPieCats.size > 0 && (
                <span className="ml-2 text-brand-400">
                  · {hiddenPieCats.size} hidden
                </span>
              )}
            </span>
            <span className="text-sm font-semibold text-slate-200">
              {formatCurrency(visiblePie.total)}
            </span>
          </div>
          {pieCategoryData.allItems.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={
                      visiblePie.items.length > 0
                        ? visiblePie.items
                        : // Placeholder ring so the chart doesn't collapse
                          // when every category is hidden.
                          [{ name: '__empty', value: 1 }]
                    }
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={55}
                    paddingAngle={visiblePie.items.length > 0 ? 2 : 0}
                    stroke="#0b1020"
                    strokeWidth={2}
                    isAnimationActive
                    animationDuration={500}
                  >
                    {(visiblePie.items.length > 0
                      ? visiblePie.items
                      : [{ name: '__empty', value: 1 }]
                    ).map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === '__empty'
                            ? '#1c2340'
                            : CATEGORY_COLORS[entry.name as Category]
                        }
                      />
                    ))}
                  </Pie>
                  {visiblePie.items.length > 0 && <Tooltip {...darkTooltip} />}
                </PieChart>
              </ResponsiveContainer>
              <CategoryToggleLegend
                items={pieCategoryData.allItems}
                hidden={hiddenPieCats}
                total={visiblePie.total}
                onToggle={togglePieCategory}
                onReset={resetPieCategories}
              />
            </>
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

        {/* Stacked bar: category breakdown by day (horizontally scrollable) */}
        <ChartCard
          title="Daily spending breakdown"
          className="lg:col-span-2"
          delay={240}
          headerRight={
            selectedDayKey && onDaySelect ? (
              <button
                type="button"
                onClick={() => onDaySelect(null)}
                className="btn-ghost text-xs"
              >
                Clear day filter
              </button>
            ) : undefined
          }
        >
          <p className="mb-2 text-xs text-slate-500">
            {selectedDayKey
              ? 'Tap the highlighted bar again to clear the filter.'
              : 'Tap a bar to see just that day\u2019s expenses below. Scroll sideways for more days →'}
          </p>
          <div className="-mx-4 overflow-x-auto sm:-mx-5">
            <div
              className="px-4 sm:px-5"
              style={{ width: dailyChartWidth, height: 340 }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byDay}
                  margin={{ top: 10, right: 10, bottom: 0, left: 0 }}
                  barCategoryGap="18%"
                  onClick={(state) => {
                    if (!onDaySelect) return;
                    // Recharts passes activePayload for the clicked bar group
                    const payload = (
                      state as unknown as {
                        activePayload?: { payload?: { dayKey?: string } }[];
                      }
                    )?.activePayload?.[0]?.payload;
                    const clickedKey = payload?.dayKey;
                    if (!clickedKey) return;
                    onDaySelect(clickedKey === selectedDayKey ? null : clickedKey);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1c2340" />
                  <XAxis
                    dataKey="day"
                    stroke="#64748b"
                    fontSize={11}
                    interval={0}
                    tickMargin={6}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    tickFormatter={currencyTick}
                    width={48}
                  />
                  <Tooltip
                    {...darkTooltip}
                    cursor={{ fill: 'rgba(148,163,184,0.06)' }}
                  />
                  <Legend {...legendStyle} />
                  {activeCategories.map((c) => (
                    <Bar
                      key={c}
                      dataKey={c}
                      stackId="cat"
                      fill={CATEGORY_COLORS[c]}
                      radius={[4, 4, 0, 0]}
                      animationDuration={600}
                    >
                      {byDay.map((row) => {
                        const dimmed =
                          selectedDayKey && row.dayKey !== selectedDayKey;
                        return (
                          <Cell
                            key={String(row.dayKey)}
                            fillOpacity={dimmed ? 0.25 : 1}
                            stroke={
                              row.dayKey === selectedDayKey
                                ? '#f8fafc'
                                : undefined
                            }
                            strokeWidth={row.dayKey === selectedDayKey ? 1.5 : 0}
                          />
                        );
                      })}
                    </Bar>
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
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
  headerRight,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  headerRight?: React.ReactNode;
}) {
  return (
    <div
      className={`card p-4 sm:p-5 animate-fade-in-up ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
        {headerRight}
      </div>
      {children}
    </div>
  );
}

function RangeToggle<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { key: T; label: string }[];
}) {
  return (
    <div
      role="tablist"
      aria-label="Time range"
      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-1"
    >
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <button
            key={opt.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.key)}
            className={
              'rounded-md px-2.5 py-1 text-xs font-medium transition ' +
              (active
                ? 'bg-brand-gradient text-white shadow-sm shadow-brand-600/30'
                : 'text-slate-300 hover:bg-white/5 hover:text-white')
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function rangeSubtitle(range: PieRange): string {
  switch (range) {
    case 'today':
      return 'Today';
    case '7d':
      return 'Last 7 days';
    case '30d':
      return 'Last 30 days';
    case 'all':
    default:
      return 'All time';
  }
}

function EmptyState() {
  return (
    <div className="flex h-[300px] items-center justify-center text-sm text-slate-500">
      No data to display
    </div>
  );
}

function CategoryToggleLegend({
  items,
  hidden,
  total,
  onToggle,
  onReset,
}: {
  items: { name: Category; value: number }[];
  hidden: Set<Category>;
  total: number;
  onToggle: (cat: Category) => void;
  onReset: () => void;
}) {
  return (
    <div className="mt-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-wide text-slate-500">
          Tap a category to hide it
        </p>
        {hidden.size > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-brand-400 hover:text-brand-300"
          >
            Show all
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const isHidden = hidden.has(item.name);
          const pct = total > 0 && !isHidden ? (item.value / total) * 100 : 0;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => onToggle(item.name)}
              aria-pressed={!isHidden}
              className={
                'group inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition ' +
                (isHidden
                  ? 'border-white/5 bg-white/[0.02] text-slate-500 hover:border-white/10 hover:text-slate-300'
                  : 'border-white/10 bg-white/5 text-slate-200 hover:border-white/20 hover:bg-white/10')
              }
              title={
                isHidden
                  ? `Show ${item.name}`
                  : `Hide ${item.name} · ${formatCurrency(item.value)}`
              }
            >
              <span
                className="h-2.5 w-2.5 rounded-full transition"
                style={{
                  backgroundColor: CATEGORY_COLORS[item.name],
                  opacity: isHidden ? 0.35 : 1,
                }}
              />
              <span
                className={
                  'font-medium ' + (isHidden ? 'line-through opacity-70' : '')
                }
              >
                {item.name}
              </span>
              {!isHidden && (
                <span className="text-[10px] text-slate-400">
                  {pct.toFixed(0)}%
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
