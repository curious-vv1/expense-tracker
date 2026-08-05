import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const name = user?.displayName || user?.email || '';
  const initials = name
    .split(/[\s@]/)[0]
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-white/5 bg-ink-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient font-bold text-white shadow-md shadow-brand-600/40">
              ₹
            </div>
            <h1 className="text-base font-semibold tracking-tight sm:text-lg">
              Expense Tracker
            </h1>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-xs font-semibold text-white">
                {initials || '?'}
              </div>
              <span className="max-w-[10rem] truncate text-sm text-slate-300">
                {name}
              </span>
            </div>
            <button onClick={() => logout()} className="btn-ghost">
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 animate-fade-in">
        {children}
      </main>
    </div>
  );
}
