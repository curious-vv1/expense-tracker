import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { Category } from '../lib/categories';
import type { Expense, ExpenseDoc } from '../types/expense';

interface NewExpenseInput {
  amount: number;
  category: Category;
  description: string;
  date: Date;
}

export function useExpenses() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setExpenses([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc'),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: Expense[] = snap.docs.map((d) => {
          const data = d.data() as ExpenseDoc;
          return {
            id: d.id,
            userId: data.userId,
            amount: data.amount,
            category: data.category,
            description: data.description,
            date: data.date.toDate(),
            createdAt: data.createdAt?.toDate(),
          };
        });
        setExpenses(items);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
    return unsub;
  }, [user]);

  async function addExpense(input: NewExpenseInput) {
    if (!user) throw new Error('Not authenticated');
    const write = addDoc(collection(db, 'expenses'), {
      userId: user.uid,
      amount: input.amount,
      category: input.category,
      description: input.description,
      date: Timestamp.fromDate(input.date),
      createdAt: serverTimestamp(),
    });
    await withTimeout(
      write,
      15000,
      "Firestore didn't respond. Make sure the database is created in the Firebase console and rules are published.",
    );
  }

  async function removeExpense(id: string) {
    await withTimeout(deleteDoc(doc(db, 'expenses', id)), 15000);
  }

  return { expenses, loading, error, addExpense, removeExpense };
}

function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message = 'Request timed out',
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise
      .then((v) => {
        clearTimeout(timer);
        resolve(v);
      })
      .catch((e) => {
        clearTimeout(timer);
        reject(e);
      });
  });
}
