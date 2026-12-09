import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth, User } from '../auth';
import { Expenses } from '../expenses';
import { FormatService } from '../format.service';
import { I18nService, LANGS } from '../i18n.service';

@Component({
  selector: 'app-admin', imports: [DatePipe, FormsModule],
  styles: [`
    :host { display: block; min-height: 100vh; }
    .page { max-width: 920px; margin: 0 auto; padding: 32px 20px 80px; font-family: 'Inter', 'Segoe UI', sans-serif; }
    @keyframes fade { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; animation: fade .4s ease both; flex-wrap: wrap; gap: 12px; }
    .top h1 { font-size: 26px; margin: 0; font-weight: 700; letter-spacing: -.4px; }
    .toolbar { display: flex; gap: 8px; flex-wrap: wrap; }
    .card { border-radius: 14px; padding: 24px; margin-bottom: 18px; animation: fade .35s ease both; }
    .light .card { background: rgba(255,255,255,.82); border: 1px solid rgba(255,255,255,.9); box-shadow: 0 8px 30px rgba(99,102,241,.10); backdrop-filter: blur(12px); }
    .dark .card { background: rgba(23,32,58,.75); border: 1px solid #26314f; box-shadow: 0 6px 24px rgba(0,0,0,.35); backdrop-filter: blur(12px); }
    .card h3 { margin: 0 0 18px; font-size: 14px; font-weight: 600; }
    .stats { display: flex; flex-wrap: wrap; gap: 18px; }
    .stat { flex: 1 1 150px; }
    .stat span { font-size: 12.5px; opacity: .65; }
    .stat b { display: block; font-size: 24px; margin-top: 4px; }
    select { padding: 10px 12px; border-radius: 9px; font-size: 14px; width: auto; box-sizing: border-box; }
    .light select { border: 1px solid #d7dbe0; background: rgba(255,255,255,.95); color: #0f172a; }
    .dark select { border: 1px solid #2e3a5c; background: rgba(14,22,38,.9); color: #e8eef8; }
    button { padding: 10px 16px; border: 0; border-radius: 9px; cursor: pointer; font-size: 13.5px; font-weight: 600;
      color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); transition: filter .2s, transform .12s; }
    button:hover { filter: brightness(1.08); transform: translateY(-1px); }
    button.grey { background: transparent; color: inherit; }
    .light button.grey { border: 1px solid #d7dbe0; }
    .dark button.grey { border: 1px solid #2e3a5c; }
    button.red { background: linear-gradient(135deg, #fb7185, #ef4444); }
    button.orange { background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #422006; }
    .actions { display: flex; gap: 6px; flex-wrap: wrap; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; font-size: 11.5px; text-transform: uppercase; letter-spacing: .5px; padding: 10px 8px; font-weight: 600; opacity: .55; }
    td { padding: 13px 8px; font-size: 14px; vertical-align: middle; }
    .light td { border-top: 1px solid rgba(139,92,246,.12); }
    .dark td { border-top: 1px solid #26314f; }
    .badge { padding: 3px 9px; border-radius: 20px; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .badge.ok { background: #d1fae5; color: #065f46; }
    .badge.trial { background: #e0e7ff; color: #3730a3; }
    .badge.no { background: #fee2e2; color: #991b1b; }
    .badge.blocked { background: #fef3c7; color: #92400e; }
    .detail { margin-top: 14px; border-radius: 12px; padding: 14px; }
    .light .detail { background: rgba(139,92,246,.06); } .dark .detail { background: rgba(139,92,246,.12); }
    .detail h4 { margin: 0 0 10px; font-size: 13px; }
    @media (max-width: 700px) {
      .page { padding: 20px 14px 60px; }
      .top h1 { font-size: 22px; }
      .card { padding: 18px; }
      table, thead, tbody, th, td, tr { display: block; }
      thead { display: none; }
      tr { padding: 12px 0; } .light tr { border-top: 1px solid rgba(139,92,246,.12); } .dark tr { border-top: 1px solid #26314f; }
      td { border: 0 !important; padding: 4px 0; }
      td::before { content: attr(data-l); display: block; font-size: 11px; opacity: .55; text-transform: uppercase; }
    }
  `],
  template: `
  <div [class]="theme">
    <div class="page">
      <div class="top">
        <h1>{{ i18n.t('adminTitle') }}</h1>
        <div class="toolbar">
          <select [(ngModel)]="langue" (ngModelChange)="changeLang($event)">
            @for (l of langs; track l.code) { <option [value]="l.code">{{ l.label }}</option> }
          </select>
          <button class="grey" (click)="toggle()">{{ theme === 'dark' ? i18n.t('light') : i18n.t('dark') }}</button>
          <button class="grey" (click)="logout()">{{ i18n.t('logout') }}</button>
        </div>
      </div>

      <div class="card">
        <div class="stats">
          <div class="stat"><span>{{ i18n.t('adminUsers') }}</span><b>{{ users().length }}</b></div>
          <div class="stat"><span>{{ i18n.t('adminPaying') }}</span><b>{{ paying() }}</b></div>
          <div class="stat"><span>{{ i18n.t('adminRevenue') }}</span><b>{{ fmt.money(paying()) }}</b></div>
          <div class="stat"><span>{{ i18n.t('adminBlocked') }}</span><b>{{ blockedCount() }}</b></div>
          <div class="stat"><span>{{ i18n.t('adminSpentAll') }}</span><b>{{ fmt.money(allSpent()) }}</b></div>
          <div class="stat"><span>{{ i18n.t('adminTopCat') }}</span><b>{{ topCategory() }}</b></div>
        </div>
      </div>

      <div class="card">
        <h3>{{ i18n.t('adminList') }}</h3>
        <table>
          <thead>
            <tr>
              <th>{{ i18n.t('email') }}</th>
              <th>{{ i18n.t('adminSince') }}</th>
              <th>{{ i18n.t('adminStatus') }}</th>
              <th>{{ i18n.t('expenses') }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
          @for (u of users(); track u.email) {
            <tr>
              <td [attr.data-l]="i18n.t('email')">{{ u.email }}</td>
              <td [attr.data-l]="i18n.t('adminSince')">{{ u.createdAt | date }}</td>
              <td [attr.data-l]="i18n.t('adminStatus')">
                <span class="badge" [class.ok]="status(u) === 'paying'" [class.trial]="status(u) === 'trial'"
                      [class.blocked]="status(u) === 'blocked'" [class.no]="status(u) === 'expired'">
                  {{ i18n.t('st_' + status(u)) }}
                </span>
              </td>
              <td [attr.data-l]="i18n.t('expenses')">{{ count(u.email) }}</td>
              <td>
                <div class="actions">
                  <button class="grey" (click)="toggleDetail(u.email)">{{ i18n.t('adminView') }}</button>
                  <button class="grey" (click)="auth.toggleBlock(u.email)">{{ u.blocked ? i18n.t('adminUnblock') : i18n.t('adminBlock') }}</button>
                  <button class="orange" (click)="auth.extend(u.email, 1)">+1 {{ i18n.t('adminMonth') }}</button>
                  <button class="orange" (click)="auth.extend(u.email, 3)">+3</button>
                  <button class="grey" (click)="auth.resetTrial(u.email)">{{ i18n.t('adminResetTrial') }}</button>
                  <button class="red" (click)="auth.remove(u.email)">{{ i18n.t('remove') }}</button>
                </div>
              </td>
            </tr>
            @if (open === u.email) {
              <tr><td colspan="5">
                <div class="detail">
                  <h4>{{ i18n.t('adminExpensesOf') }} {{ u.email }} — {{ fmt.money(userTotal(u.email)) }}</h4>
                  @if (userExpenses(u.email).length) {
                    <table>
                      @for (e of userExpenses(u.email); track e.id) {
                        <tr>
                          <td [attr.data-l]="i18n.t('date')">{{ e.date }}</td>
                          <td [attr.data-l]="i18n.t('labelPh')">{{ e.label }}</td>
                          <td [attr.data-l]="i18n.t('category')">{{ e.category }}</td>
                          <td [attr.data-l]="i18n.t('amount')">{{ fmt.money(e.amount) }}</td>
                        </tr>
                      }
                    </table>
                  } @else { <p>{{ i18n.t('noExpense') }}</p> }
                </div>
              </td></tr>
            }
          }
          </tbody>
        </table>
      </div>
    </div>
  </div>`,
})
export class Admin {
  theme: 'light' | 'dark' = 'dark';
  langs = LANGS;
  langue = 'fr';
  open = '';

  constructor(public auth: Auth, private exp: Expenses, public fmt: FormatService,
              public i18n: I18nService, private r: Router) {
    this.theme = (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
    document.body.classList.toggle('dark', this.theme === 'dark');
    this.langue = this.i18n.lang;
  }
  changeLang(code: string) { this.i18n.lang = code; }
  toggle() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', this.theme);
    document.body.classList.toggle('dark', this.theme === 'dark');
  }
  users() { return this.auth.users().filter(u => u.role === 'user'); }
  paying() { return this.users().filter(u => (u.paidUntil ?? 0) > Date.now()).length; }
  blockedCount() { return this.users().filter(u => u.blocked).length; }
  count(email: string) { return this.exp.all().filter(e => e.owner === email).length; }
  userExpenses(email: string) { return this.exp.all().filter(e => e.owner === email); }
  userTotal(email: string) { return this.userExpenses(email).reduce((s, e) => s + e.amount, 0); }
  allSpent() { return this.exp.all().reduce((s, e) => s + e.amount, 0); }
  topCategory() {
    const m = new Map<string, number>();
    this.exp.all().forEach(e => m.set(e.category, (m.get(e.category) ?? 0) + e.amount));
    const top = [...m.entries()].sort((a, b) => b[1] - a[1])[0];
    return top ? top[0] : '—';
  }
  toggleDetail(email: string) { this.open = this.open === email ? '' : email; }
  status(u: User): string {
    if (u.blocked) return 'blocked';
    if ((u.paidUntil ?? 0) > Date.now()) return 'paying';
    return this.auth.trialEnd(u).getTime() > Date.now() ? 'trial' : 'expired';
  }
  logout() { this.auth.logout(); this.r.navigate(['/login']); }
}
