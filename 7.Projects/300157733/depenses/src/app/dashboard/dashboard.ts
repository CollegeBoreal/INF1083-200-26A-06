import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Auth } from '../auth';
import { Expenses, Expense } from '../expenses';
import { FormatService, CURRENCIES } from '../format.service';
import { I18nService, LANGS } from '../i18n.service';

@Component({
  selector: 'app-dashboard', imports: [FormsModule, DatePipe],
  styles: [`
    :host { display: block; min-height: 100vh; }
    .light { color: #0f172a; }
    .dark { color: #e8eef8; }
    .page { max-width: 880px; margin: 0 auto; padding: 32px 20px 80px; font-family: 'Inter', 'Segoe UI', sans-serif; }
    @keyframes fade { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; animation: fade .4s ease both; flex-wrap: wrap; gap: 12px; }
    .top h1 { font-size: 26px; margin: 0; font-weight: 700; letter-spacing: -.4px; }
    .sub { margin: 6px 0 0; font-size: 13px; opacity: .65; }
    .tabs { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; animation: fade .4s ease both; }
    .tabs button { background: transparent; color: inherit; opacity: .6; border: 1px solid transparent; font-weight: 600; backdrop-filter: blur(6px); }
    .light .tabs button.active { background: rgba(255,255,255,.9); border-color: rgba(139,92,246,.35); opacity: 1; color: #4c1d95; }
    .dark .tabs button.active { background: rgba(23,32,58,.85); border-color: #26314f; opacity: 1; color: #fff; }
    .card { border-radius: 14px; padding: 24px; margin-bottom: 18px; animation: fade .35s ease both; transition: background .35s, border-color .35s, box-shadow .35s; }
    .light .card { background: rgba(255,255,255,.82); border: 1px solid rgba(255,255,255,.9);
      box-shadow: 0 8px 30px rgba(99,102,241,.10); backdrop-filter: blur(12px); }
    .dark .card { background: rgba(23,32,58,.75); border: 1px solid #26314f;
      box-shadow: 0 6px 24px rgba(0,0,0,.35); backdrop-filter: blur(12px); }
    .card h3 { margin: 0 0 18px; font-size: 14px; font-weight: 600; }
    .row { display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end; }
    .field { display: flex; flex-direction: column; flex: 1 1 170px; }
    .field label { font-size: 12.5px; margin-bottom: 6px; font-weight: 500; opacity: .7; }
    input, select { padding: 11px 12px; border-radius: 9px; font-size: 14px; width: 100%; box-sizing: border-box; transition: background .3s, color .3s; }
    .light input, .light select { border: 1px solid #d7dbe0; background: rgba(255,255,255,.95); color: #0f172a; }
    .dark input, .dark select { border: 1px solid #2e3a5c; background: rgba(14,22,38,.9); color: #e8eef8; }
    input:focus, select:focus { outline: none; border-color: #8b5cf6; box-shadow: 0 0 0 4px rgba(139,92,246,.16); }
    button { padding: 11px 20px; border: 0; border-radius: 9px; cursor: pointer; font-size: 14px; font-weight: 600;
      color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1); transition: filter .2s, transform .12s; }
    button:hover { filter: brightness(1.08); transform: translateY(-1px); }
    button.ghost, button.grey { background: transparent; color: inherit; }
    .light button.ghost, .light button.grey { border: 1px solid #d7dbe0; }
    .dark button.ghost, .dark button.grey { border: 1px solid #2e3a5c; }
    button.red { background: linear-gradient(135deg, #fb7185, #ef4444); }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; font-size: 11.5px; text-transform: uppercase; letter-spacing: .5px; padding: 10px 8px; font-weight: 600; opacity: .55; }
    td { padding: 14px 8px; font-size: 14px; }
    .light td { border-top: 1px solid rgba(139,92,246,.12); }
    .dark td { border-top: 1px solid #26314f; }
    .total { font-size: 22px; font-weight: 700; margin: 18px 0 0; }
    .kpi { font-size: 30px; font-weight: 800; margin: 4px 0 0; }
    .kpi.ok { color: #10b981; }
    .kpi.bad { color: #ef4444; }
    .bar { border-radius: 8px; height: 12px; overflow: hidden; margin: 12px 0 6px; }
    .light .bar { background: #eef1f4; } .dark .bar { background: #26314f; }
    .bar > i { display: block; height: 12px; background: linear-gradient(90deg, #8b5cf6, #10b981); transition: width .5s ease; }
    .warn { color: #dc2626; font-weight: 600; }
    .toolbar { display: flex; gap: 8px; flex-wrap: wrap; }
    @media (max-width: 560px) {
      .page { padding: 20px 14px 60px; }
      .top h1 { font-size: 22px; }
      .card { padding: 18px; }
      .row { flex-direction: column; align-items: stretch; }
      .field { flex: 1 1 auto; }
    }
  `],
  template: `
  <div [class]="theme">
    <div class="page">
      <div class="top">
        <div>
          <h1>{{ i18n.t('appName') }}</h1>
          <p class="sub">{{ i18n.t('trialUntil') }} {{ auth.trialEnd(auth.current()!) | date }}</p>
        </div>
        <div class="toolbar">
          <select [(ngModel)]="langue" (ngModelChange)="changeLang($event)" style="width:auto;padding:10px 12px">
            @for (l of langs; track l.code) { <option [value]="l.code">{{ l.label }}</option> }
          </select>
          <select [(ngModel)]="devise" (ngModelChange)="changeCurrency($event)" style="width:auto;padding:10px 12px">
            @for (c of currencies; track c.code) { <option [value]="c.code">{{ c.label }}</option> }
          </select>
          <button class="grey" (click)="toggle()">{{ theme === 'dark' ? i18n.t('light') : i18n.t('dark') }}</button>
          <button class="grey" (click)="logout()">{{ i18n.t('logout') }}</button>
        </div>
      </div>

      @if (!auth.hasAccess()) {
        <div class="card">
          <p class="warn">{{ i18n.t('trialOver') }}</p>
          <button (click)="auth.pay()">{{ i18n.t('pay') }}</button>
        </div>
      } @else {

        <div class="tabs">
          <button [class.active]="tab === 'dep'" (click)="tab = 'dep'">{{ i18n.t('tabsDep') }}</button>
          <button [class.active]="tab === 'budget'" (click)="tab = 'budget'">{{ i18n.t('tabsBudget') }}</button>
          <button [class.active]="tab === 'goal'" (click)="tab = 'goal'">{{ i18n.t('tabsGoal') }}</button>
          <button [class.active]="tab === 'hist'" (click)="tab = 'hist'">{{ i18n.t('tabsHist') }}</button>
        </div>

        @if (tab === 'dep') {
          <div class="card">
            <h3>{{ editId ? i18n.t('editExpense') : i18n.t('addExpense') }}</h3>
            <form (ngSubmit)="save()">
              <div class="row">
                <div class="field">
                  <label>{{ i18n.t('label') }}</label>
                  <input [(ngModel)]="label" name="l" [placeholder]="i18n.t('labelPh')">
                </div>
                <div class="field">
                  <label>{{ i18n.t('amount') }}</label>
                  <input [(ngModel)]="amount" name="a" type="number" placeholder="0.00">
                </div>
              </div>
              <div class="row" style="margin-top:14px">
                <div class="field">
                  <label>{{ i18n.t('category') }}</label>
                  <select [(ngModel)]="category" name="c">
                    @for (c of i18n.categories; track c) { <option [value]="c">{{ c }}</option> }
                  </select>
                </div>
                <div class="field">
                  <label>{{ i18n.t('expenseDate') }}</label>
                  <input [(ngModel)]="date" name="d" type="date">
                </div>
                <div class="field" style="flex:0 0 auto"><button>{{ editId ? i18n.t('save') : i18n.t('add') }}</button></div>
                @if (editId) { <div class="field" style="flex:0 0 auto"><button type="button" class="ghost" (click)="cancel()">{{ i18n.t('cancel') }}</button></div> }
              </div>
            </form>
          </div>

          <div class="card">
            <h3>{{ i18n.t('expenses') }}</h3>
            <table>
              <tr><th>{{ i18n.t('date') }}</th><th>{{ i18n.t('labelPh') }}</th><th>{{ i18n.t('category') }}</th><th>{{ i18n.t('amount') }}</th><th></th></tr>
              @for (e of exp.mine(); track e.id) {
                <tr>
                  <td>{{ e.date }}</td><td>{{ e.label }}</td><td>{{ e.category }}</td>
                  <td>{{ fmt.money(e.amount) }}</td>
                  <td style="white-space:nowrap;text-align:right">
                    <button type="button" class="ghost" (click)="edit(e)">{{ i18n.t('modify') }}</button>
                    <button type="button" class="red" (click)="exp.delete(e.id)">{{ i18n.t('remove') }}</button>
                  </td>
                </tr>
              }
            </table>
            <p class="total">{{ i18n.t('total') }} : {{ fmt.money(total()) }}</p>
          </div>

          <div class="card">
            <h3>{{ i18n.t('byCategory') }}</h3>
            <table>
              @for (c of byCategory(); track c[0]) {
                <tr><td>{{ c[0] }}</td><td>{{ fmt.money(c[1]) }}</td></tr>
              }
            </table>
          </div>
        }

        @if (tab === 'budget') {
          <div class="card">
            <h3>{{ i18n.t('budget') }}</h3>
            <div class="row">
              <div class="field">
                <label>{{ i18n.t('income') }}</label>
                <input [(ngModel)]="income" type="number" name="i" (change)="saveProfile()">
              </div>
              <div class="field">
                <label>{{ i18n.t('account') }}</label>
                <input [(ngModel)]="account" type="number" name="ac" (change)="saveProfile()">
              </div>
              <div class="field">
                <label>{{ i18n.t('card') }}</label>
                <input [(ngModel)]="card" type="number" name="ca" (change)="saveProfile()">
              </div>
            </div>
          </div>

          <div class="card">
            <h3>{{ i18n.t('situation') }}</h3>
            <p>{{ i18n.t('available') }} : <b>{{ fmt.money(available()) }}</b></p>
            <p>{{ i18n.t('monthSpent') }} : <b>{{ fmt.money(monthTotal()) }}</b></p>
            <p>{{ i18n.t('left') }} : <span class="kpi" [class.ok]="left() >= 0" [class.bad]="left() < 0">{{ fmt.money(left()) }}</span></p>
            @if (left() < 0) { <p class="warn">{{ i18n.t('overspend') }}</p> }
          </div>
        }

        @if (tab === 'goal') {
          <div class="card">
            <h3>{{ i18n.t('goal') }}</h3>
            <div class="row">
              <div class="field">
                <label>{{ i18n.t('goalName') }}</label>
                <input [(ngModel)]="goalName" (change)="saveProfile()" [placeholder]="i18n.t('goalPh')">
              </div>
              <div class="field">
                <label>{{ i18n.t('goalAmount') }}</label>
                <input [(ngModel)]="goalAmount" type="number" (change)="saveProfile()">
              </div>
              <div class="field">
                <label>{{ i18n.t('goalSaved') }}</label>
                <input [(ngModel)]="goalSaved" type="number" (change)="saveProfile()">
              </div>
            </div>
            @if (goalAmount > 0) {
              <div class="bar"><i [style.width.%]="goalPct()"></i></div>
              <p>{{ fmt.money(goalSaved) }} / {{ fmt.money(goalAmount) }} — {{ goalPct() }} %</p>
              <p>{{ i18n.t('goalLeft') }} : <b>{{ fmt.money(goalAmount - goalSaved) }}</b></p>
              <p>{{ i18n.t('goalMonthly') }} : <b>{{ fmt.money(monthlyToSave()) }}</b></p>
            } @else {
              <p>{{ i18n.t('goalEmpty') }}</p>
            }
          </div>
        }

        @if (tab === 'hist') {
          <div class="card">
            <h3>{{ i18n.t('history') }}</h3>
            @for (m of exp.byMonth(); track m.month) {
              <p style="margin:16px 0 6px"><b>{{ m.month }}</b> — {{ fmt.money(m.total) }}</p>
              <table>
                @for (e of m.items; track e.id) {
                  <tr><td>{{ e.date }}</td><td>{{ e.label }}</td><td>{{ e.category }}</td><td>{{ fmt.money(e.amount) }}</td></tr>
                }
              </table>
            }
            @if (exp.byMonth().length === 0) { <p>{{ i18n.t('noExpense') }}</p> }
          </div>
        }
      }
    </div>
  </div>`,
})
export class Dashboard {
  theme: 'light' | 'dark' = 'dark';
  tab: 'dep' | 'budget' | 'goal' | 'hist' = 'dep';
  langs = LANGS;
  langue = 'fr';
  currencies = CURRENCIES;
  devise = 'EUR';
  label = ''; amount = 0; category = ''; editId: number | null = null;
  date = new Date().toISOString().slice(0, 10);
  income = 0; account = 0; card = 0;
  goalName = ''; goalAmount = 0; goalSaved = 0;

  constructor(public auth: Auth, public exp: Expenses, public fmt: FormatService,
              public i18n: I18nService, private r: Router) {
    this.theme = (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
    document.body.classList.toggle('dark', this.theme === 'dark');
    this.langue = this.i18n.lang;
    this.devise = this.fmt.currency;
    this.category = this.i18n.categories[0];
    const u = this.auth.current();
    this.income = u?.income ?? 0; this.account = u?.account ?? 0; this.card = u?.card ?? 0;
    this.goalName = u?.goalName ?? ''; this.goalAmount = u?.goalAmount ?? 0; this.goalSaved = u?.goalSaved ?? 0;
  }
  changeLang(code: string) {
    this.i18n.lang = code;
    this.categories = this.i18n.categories;
    if (!this.editId) this.category = this.categories[0];
  }
  get categories() { return this.i18n.categories; }
  set categories(v: string[]) { /* lecture seule, pilotée par la langue */ }
  changeCurrency(code: string) { this.fmt.currency = code; }
  toggle() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', this.theme);
    document.body.classList.toggle('dark', this.theme === 'dark');
  }
  saveProfile() {
    this.auth.saveProfile(this.auth.current()!.email, {
      income: this.income, account: this.account, card: this.card,
      goalName: this.goalName, goalAmount: this.goalAmount, goalSaved: this.goalSaved
    });
  }
  available() { return this.account + this.card; }
  monthTotal() {
    const m = new Date().toISOString().slice(0, 7);
    return this.exp.mine().filter(e => e.date.startsWith(m)).reduce((s, e) => s + e.amount, 0);
  }
  left() { return this.income + this.available() - this.monthTotal(); }
  goalPct() { return this.goalAmount > 0 ? Math.min(100, Math.round(this.goalSaved / this.goalAmount * 100)) : 0; }
  monthlyToSave() { return this.goalAmount > 0 ? Math.max(0, Math.round((this.goalAmount - this.goalSaved) / 12)) : 0; }
  save() {
    if (!this.label || !this.amount) return;
    const data = { label: this.label, amount: this.amount, category: this.category, date: this.date };
    if (this.editId) this.exp.update(this.editId, data); else this.exp.add(data);
    this.cancel();
  }
  edit(e: Expense) {
    this.editId = e.id; this.label = e.label; this.amount = e.amount;
    this.category = e.category; this.date = e.date;
  }
  cancel() {
    this.editId = null; this.label = ''; this.amount = 0;
    this.category = this.categories[0]; this.date = new Date().toISOString().slice(0, 10);
  }
  total() { return this.exp.mine().reduce((s, e) => s + e.amount, 0); }
  byCategory() {
    const m = new Map<string, number>();
    this.exp.mine().forEach(e => m.set(e.category, (m.get(e.category) ?? 0) + e.amount));
    return [...m.entries()];
  }
  logout() { this.auth.logout(); this.r.navigate(['/login']); }
}
