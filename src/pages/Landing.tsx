import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Decorative background blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-32 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl animate-blob"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-20 right-[-6rem] h-[28rem] w-[28rem] rounded-full bg-fuchsia-500/20 blur-3xl animate-blob"
        style={{ animationDelay: '3s' }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-8rem] left-1/3 h-96 w-96 rounded-full bg-pink-500/15 blur-3xl animate-blob"
        style={{ animationDelay: '6s' }}
      />

      {/* Nav */}
      <header className="relative z-10">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 animate-fade-in-down">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient font-bold text-white shadow-lg shadow-brand-600/40">
              ₹
            </div>
            <span className="text-lg font-semibold tracking-tight">
              Expense Tracker
            </span>
          </Link>
          <div className="flex items-center gap-2 animate-fade-in-down" style={{ animationDelay: '80ms' }}>
            {user ? (
              <Link to="/app" className="btn-primary">
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost hidden sm:inline-flex">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get started
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero */}
      <main className="relative z-10">
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <span
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 animate-fade-in-up"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Free forever · Powered by Firebase
              </span>
              <h1
                className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl animate-fade-in-up"
                style={{ animationDelay: '60ms' }}
              >
                Track every rupee.{' '}
                <span className="bg-brand-gradient bg-clip-text text-transparent">
                  Understand every habit.
                </span>
              </h1>
              <p
                className="mt-5 max-w-xl text-base text-slate-300 sm:text-lg animate-fade-in-up"
                style={{ animationDelay: '140ms' }}
              >
                Log expenses in seconds and see beautiful, real-time charts of where
                your money goes — food, travel, rent, clothes and more. Your data,
                private and synced across devices.
              </p>
              <div
                className="mt-8 flex flex-col gap-3 sm:flex-row animate-fade-in-up"
                style={{ animationDelay: '220ms' }}
              >
                <Link to={user ? '/app' : '/register'} className="btn-primary px-5 py-2.5 text-base">
                  {user ? 'Open your dashboard' : 'Create free account'}
                </Link>
                <Link to={user ? '/app' : '/login'} className="btn-ghost px-5 py-2.5 text-base">
                  {user ? 'Continue' : 'I already have an account'}
                </Link>
              </div>
              <p
                className="mt-4 text-xs text-slate-500 animate-fade-in-up"
                style={{ animationDelay: '280ms' }}
              >
                No credit card. Sign up with an email and password.
              </p>
            </div>

            {/* Preview card */}
            <div
              className="relative animate-scale-in"
              style={{ animationDelay: '150ms' }}
            >
              <div className="absolute -inset-6 rounded-3xl bg-brand-gradient opacity-20 blur-2xl" />
              <div className="relative card p-5 sm:p-6 animate-float">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400">
                      This month
                    </p>
                    <p className="mt-1 text-3xl font-semibold">
                      ₹24,380
                      <span className="ml-2 text-sm font-medium text-emerald-400">
                        ↓ 12%
                      </span>
                    </p>
                  </div>
                  <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-lg bg-brand-gradient font-bold text-white">
                    ₹
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    { label: 'Food', pct: 78, color: '#ef4444' },
                    { label: 'Rent', pct: 62, color: '#8b5cf6' },
                    { label: 'Travel', pct: 45, color: '#3b82f6' },
                    { label: 'Clothes', pct: 28, color: '#ec4899' },
                  ].map((row, i) => (
                    <div key={row.label} className="animate-fade-in-up" style={{ animationDelay: `${300 + i * 90}ms` }}>
                      <div className="mb-1 flex items-center justify-between text-xs text-slate-300">
                        <span>{row.label}</span>
                        <span className="text-slate-400">{row.pct}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  {[
                    { label: 'Categories', value: '11' },
                    { label: 'Charts', value: '3' },
                    { label: 'Devices', value: '∞' },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-center"
                    >
                      <p className="text-lg font-semibold text-white">{s.value}</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="card p-5 transition hover:-translate-y-1 hover:border-brand-500/30 hover:shadow-brand-600/10 animate-fade-in-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-gradient text-lg">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-white">{f.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-500">
          Built with React, Vite, Firebase & Recharts.
        </footer>
      </main>
    </div>
  );
}

const FEATURES = [
  {
    icon: '⚡',
    title: 'Real-time sync',
    body: 'Log an expense on your phone, watch it appear on your laptop instantly — Firestore handles everything.',
  },
  {
    icon: '📊',
    title: 'Beautiful analytics',
    body: 'Pie, line and stacked bar charts show what you spend, when, and on which categories.',
  },
  {
    icon: '🔒',
    title: 'Private by design',
    body: 'Firebase Auth + strict Firestore rules mean only you can read your own expenses.',
  },
  {
    icon: '📱',
    title: 'Works on every device',
    body: 'A responsive, mobile-first UI that feels great on your phone, tablet, or desktop.',
  },
  {
    icon: '🏷️',
    title: '11 categories built-in',
    body: 'Food, travel, rent, clothes, groceries and more — with stable colors across every chart.',
  },
  {
    icon: '💸',
    title: 'Zero cost',
    body: 'Runs entirely on Firebase\u2019s free Spark plan. No servers to rent, no cards required.',
  },
];