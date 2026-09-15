export const CATEGORIES = [
  'Food',
  'Travel',
  'Daily Commute',
  'Lifestyle',
  'Home',
  'Rent',
  'Accommodation',
  'Clothes',
  'Utilities',
  'Entertainment',
  'Health',
  'Education',
  'Groceries',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

// Stable colors per category (used across all charts)
export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#ef4444',
  Travel: '#3b82f6',
  'Daily Commute': '#22d3ee',
  Lifestyle: '#f97316',
  Home: '#06b6d4',
  Rent: '#8b5cf6',
  Accommodation: '#a855f7',
  Clothes: '#ec4899',
  Utilities: '#14b8a6',
  Entertainment: '#f59e0b',
  Health: '#10b981',
  Education: '#0ea5e9',
  Groceries: '#84cc16',
  Other: '#64748b',
};
