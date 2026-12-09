import { Injectable } from '@angular/core';

export interface User {
  email: string; password: string; role: 'user' | 'admin';
  createdAt: number; paidUntil?: number; blocked?: boolean;
  income?: number; account?: number; card?: number;
  goalName?: string; goalAmount?: number; goalSaved?: number;
}

const TRIAL_MS = 60 * 24 * 3600 * 1000;
const MONTH_MS = 30 * 24 * 3600 * 1000;

@Injectable({ providedIn: 'root' })
export class Auth {
  private KEY = 'users'; private SESSION = 'session';

  constructor() {
    if (!this.users().some(u => u.role === 'admin')) {
      this.save([...this.users(), {
        email: 'admin@app.com', password: 'admin123', role: 'admin', createdAt: Date.now()
      }]);
    }
  }
  users(): User[] { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); }
  private save(u: User[]) { localStorage.setItem(this.KEY, JSON.stringify(u)); }

  register(email: string, password: string): string | null {
    if (this.users().some(u => u.email === email)) return 'Email déjà utilisé';
    this.save([...this.users(), { email, password, role: 'user', createdAt: Date.now() }]);
    return null;
  }
  login(email: string, password: string): boolean {
    const u = this.users().find(x => x.email === email && x.password === password);
    if (!u || u.blocked) return false;
    localStorage.setItem(this.SESSION, email);
    return true;
  }
  isBlocked(email: string): boolean {
    return !!this.users().find(u => u.email === email)?.blocked;
  }
  logout() { localStorage.removeItem(this.SESSION); }
  current(): User | undefined {
    return this.users().find(u => u.email === localStorage.getItem(this.SESSION));
  }
  isAdmin() { return this.current()?.role === 'admin'; }
  hasAccess(): boolean {
    const u = this.current(); if (!u) return false;
    if (u.role === 'admin') return true;
    if (u.blocked) return false;
    const now = Date.now();
    return now < u.createdAt + TRIAL_MS || now < (u.paidUntil ?? 0);
  }
  trialEnd(u: User) { return new Date(u.createdAt + TRIAL_MS); }
  pay() {
    const u = this.current()!;
    const base = Math.max(Date.now(), u.paidUntil ?? 0, u.createdAt + TRIAL_MS);
    this.save(this.users().map(x => x.email === u.email ? { ...x, paidUntil: base + MONTH_MS } : x));
  }
  saveProfile(email: string, data: Partial<User>) {
    this.save(this.users().map(u => u.email === email ? { ...u, ...data } : u));
  }
  changePassword(email: string, oldPassword: string, newPassword: string): string | null {
    const u = this.users().find(x => x.email === email);
    if (!u) return 'Compte introuvable';
    if (u.password !== oldPassword) return 'Mot de passe actuel incorrect';
    this.save(this.users().map(x => x.email === email ? { ...x, password: newPassword } : x));
    return null;
  }
  requestCode(email: string): string | null {
    const u = this.users().find(x => x.email === email);
    if (!u) return null;
    const code = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem('reset_' + email, code);
    return code;
  }
  resetPassword(email: string, code: string, newPassword: string): string | null {
    const stored = localStorage.getItem('reset_' + email);
    if (!stored || stored !== code) return 'Code incorrect';
    this.save(this.users().map(u => u.email === email ? { ...u, password: newPassword } : u));
    localStorage.removeItem('reset_' + email);
    return null;
  }
  toggleBlock(email: string) {
    this.save(this.users().map(u => u.email === email ? { ...u, blocked: !u.blocked } : u));
  }
  extend(email: string, months: number) {
    const u = this.users().find(x => x.email === email); if (!u) return;
    const base = Math.max(Date.now(), u.paidUntil ?? 0, u.createdAt + TRIAL_MS);
    this.save(this.users().map(x => x.email === email
      ? { ...x, paidUntil: base + months * MONTH_MS } : x));
  }
  resetTrial(email: string) {
    this.save(this.users().map(u => u.email === email
      ? { ...u, createdAt: Date.now(), paidUntil: undefined, blocked: false } : u));
  }
  remove(email: string) { this.save(this.users().filter(u => u.email !== email)); }
}
