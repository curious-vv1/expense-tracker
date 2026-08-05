import type { Timestamp } from 'firebase/firestore';
import type { Category } from '../lib/categories';

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: Category;
  description: string;
  date: Date; // Local Date (converted from Firestore Timestamp)
  createdAt?: Date;
}

export interface ExpenseDoc {
  userId: string;
  amount: number;
  category: Category;
  description: string;
  date: Timestamp;
  createdAt: Timestamp;
}
