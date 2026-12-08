import { Injectable } from '@angular/core';
import { Auth } from './auth';

export const CATEGORIES = ['Nourriture', 'Transport', 'Logement', 'Loisirs', 'Santé', 'Factures', 'Épargne', 'Autre'];

export interface Expense { id: number; label: string; amount: number; category: string; date: string; owner: string; }

@Injectable({ providedIn: 'root' })
export class Expenses {
  constructor(private auth: Auth) {}
  all(): Expense[] { return JSON.parse(localStorage.getItem('expenses') || '[]'); }
  mine() { return this.all().filter(e => e.owner === this.auth.current()?.email); }
  add(e: Omit<Expense, 'id' | 'owner'>) {
    localStorage.setItem('expenses', JSON.stringify([...this.all(),
      { ...e, id: Date.now(), owner: this.auth.current()!.email }]));
  }
  update(id: number, data: Omit<Expense, 'id' | 'owner'>) {
    localStorage.setItem('expenses', JSON.stringify(
      this.all().map(e => e.id === id ? { ...e, ...data } : e)));
  }
  delete(id: number) {
    localStorage.setItem('expenses', JSON.stringify(this.all().filter(e => e.id !== id)));
  }
  byMonth(): { month: string; total: number; items: Expense[] }[] {
    const map = new Map<string, Expense[]>();
    this.mine().forEach(e => {
      const m = e.date.slice(0, 7);
      map.set(m, [...(map.get(m) ?? []), e]);
    });
    return [...map.entries()]
      .map(([month, items]) => ({ month, total: items.reduce((s, e) => s + e.amount, 0), items }))
      .sort((a, b) => b.month.localeCompare(a.month));
  }
}
