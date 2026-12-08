import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../auth';
import { I18nService, LANGS } from '../i18n.service';

@Component({
  selector: 'app-login', imports: [FormsModule],
  styles: [`
    :host { display: block; min-height: 100vh; }
    .wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px 16px; box-sizing: border-box; }
    .box { width: 100%; max-width: 430px; padding: 32px; border-radius: 20px; font-family: 'Inter', 'Segoe UI', sans-serif;
      background: rgba(255,255,255,.96); border: 1px solid #e8eaed; color: #0f172a;
      box-shadow: 0 20px 60px rgba(15,23,42,.14); animation: pop .45s cubic-bezier(.2,.8,.3,1) both; }
    body.dark .box { background: rgba(23,32,58,.86); border-color: #26314f; box-shadow: 0 20px 60px rgba(0,0,0,.5); backdrop-filter: blur(14px); color: #e8eef8; }
    @keyframes pop { from { opacity: 0; transform: translateY(18px) scale(.97); } to { opacity: 1; transform: none; } }
    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
    .logo { width: 46px; height: 46px; border-radius: 14px; display: flex; align-items: center; justify-content: center;
      font-size: 22px; font-weight: 800; color: #fff; background: linear-gradient(135deg, #8b5cf6, #d946ef); box-shadow: 0 8px 20px rgba(139,92,246,.4); }
    .brand h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -.3px; }
    .brand p { margin: 2px 0 0; font-size: 12.5px; opacity: .6; }
    .lang { display: flex; justify-content: flex-end; margin-bottom: 10px; }
    .lang select { width: auto; padding: 8px 10px; font-size: 13px; }
    .step { display: flex; gap: 6px; margin-bottom: 18px; }
    .step i { height: 4px; flex: 1; border-radius: 4px; background: #e2e8f0; }
    .step i.on { background: linear-gradient(90deg, #8b5cf6, #10b981); }
    .field { display: flex; flex-direction: column; margin-bottom: 14px; }
    .field label { font-size: 12.5px; margin-bottom: 6px; opacity: .72; font-weight: 500; }
    .two { display: flex; gap: 12px; }
    .two .field { flex: 1; }
    input, select { padding: 12px 13px; border-radius: 11px; font-size: 15px; width: 100%; box-sizing: border-box;
      border: 1px solid #d7dbe0; background: #fff; color: #0f172a; transition: border-color .15s, box-shadow .15s; }
    body.dark input, body.dark select { border-color: #2e3a5c; background: rgba(14,22,38,.9); color: #e8eef8; }
    input:focus, select:focus { outline: none; border-color: #8b5cf6; box-shadow: 0 0 0 4px rgba(139,92,246,.16); }
    .main { width: 100%; padding: 13px; margin-top: 6px; border: 0; border-radius: 11px; cursor: pointer;
      font-size: 15px; font-weight: 700; color: #fff; background: linear-gradient(135deg, #8b5cf6, #6366f1);
      transition: transform .12s, filter .2s; }
    .main:hover { filter: brightness(1.08); transform: translateY(-1px); }
    .link { width: 100%; padding: 11px; margin-top: 10px; border: 1px solid #d7dbe0; border-radius: 11px;
      background: transparent; cursor: pointer; font-size: 13.5px; font-weight: 600; color: inherit; }
    body.dark .link { border-color: #2e3a5c; }
    .note { font-size: 13px; padding: 14px; border-radius: 12px; margin-bottom: 18px; line-height: 1.5;
      background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    body.dark .note { background: rgba(16,49,43,.85); color: #6ee7b7; border-color: #14532d; }
    .sim { font-size: 13px; padding: 12px; border-radius: 12px; margin-bottom: 14px; text-align: center;
      background: #fef3c7; color: #92400e; border: 1px dashed #fbbf24; font-weight: 600; letter-spacing: 2px; }
    body.dark .sim { background: rgba(120,53,15,.5); color: #fcd34d; border-color: #b45309; }
    .ok { color: #10b981; font-size: 13px; margin: 8px 0 0; }
    .err { color: #ef4444; font-size: 13px; margin: 8px 0 0; }
    @media (max-width: 480px) {
      .box { padding: 22px; border-radius: 16px; }
      .two { flex-direction: column; gap: 0; }
      .brand h1 { font-size: 18px; }
    }
  `],
  template: `
  <div class="wrap">
    <div class="box">
      <div class="lang">
        <select [(ngModel)]="langue" (ngModelChange)="changeLang($event)">
          @for (l of langs; track l.code) { <option [value]="l.code">{{ l.label }}</option> }
        </select>
      </div>

      @if (mode === 'auth') {
        <div class="brand">
          <div class="logo">M</div>
          <div>
            <h1>{{ i18n.t('appName') }}</h1>
            <p>{{ signup ? i18n.t('createAccount') : i18n.t('welcomeBack') }}</p>
          </div>
        </div>

        @if (signup) {
          <div class="step"><i [class.on]="step >= 1"></i><i [class.on]="step >= 2"></i></div>
        }

        @if (!signup || step === 1) {
          <div class="field">
            <label>{{ i18n.t('email') }}</label>
            <input [(ngModel)]="email" placeholder="vous@exemple.com">
          </div>
          <div class="field">
            <label>{{ i18n.t('password') }}</label>
            <input [(ngModel)]="password" type="password" placeholder="••••••••">
          </div>
          <button class="main" (click)="submit()">{{ signup ? i18n.t('next') : i18n.t('login') }}</button>
          @if (error) { <p class="err">{{ error }}</p> }
          <button class="link" (click)="toggle()">
            {{ signup ? i18n.t('hasAccount') : i18n.t('noAccount') }}
          </button>
          @if (!signup) {
            <button class="link" (click)="startReset()">{{ i18n.t('forgot') }}</button>
          }
        }

        @if (signup && step === 2) {
          <div class="note">
            <b>{{ i18n.t('trialTitle') }}</b>, {{ i18n.t('trialText') }}<br>
            {{ i18n.t('trialUntil') }} {{ trialDate() }}.
          </div>
          <div class="field">
            <label>{{ i18n.t('cardName') }}</label>
            <input [(ngModel)]="cardName" placeholder="Prénom Nom">
          </div>
          <div class="field">
            <label>{{ i18n.t('cardNumber') }}</label>
            <input [(ngModel)]="cardNumber" placeholder="4242 4242 4242 4242">
          </div>
          <div class="two">
            <div class="field">
              <label>{{ i18n.t('exp') }}</label>
              <input [(ngModel)]="cardExp" placeholder="MM/AA">
            </div>
            <div class="field">
              <label>{{ i18n.t('cvc') }}</label>
              <input [(ngModel)]="cardCvc" placeholder="123">
            </div>
          </div>
          <button class="main" (click)="finish()">{{ i18n.t('startTrial') }}</button>
          @if (error) { <p class="err">{{ error }}</p> }
          <button class="link" (click)="step = 1">{{ i18n.t('back') }}</button>
        }
      }

      @if (mode === 'reset') {
        <div class="brand">
          <div class="logo">M</div>
          <div>
            <h1>{{ i18n.t('resetTitle') }}</h1>
          </div>
        </div>

        @if (resetStep === 1) {
          <div class="field">
            <label>{{ i18n.t('email') }}</label>
            <input [(ngModel)]="resetEmail" placeholder="vous@exemple.com">
          </div>
          <button class="main" (click)="sendCode()">{{ i18n.t('resetSend') }}</button>
          @if (resetError) { <p class="err">{{ resetError }}</p> }
        }

        @if (resetStep === 2) {
          <div class="sim">{{ i18n.t('resetSim') }} {{ shownCode }}</div>
          <div class="field">
            <label>{{ i18n.t('resetCode') }}</label>
            <input [(ngModel)]="resetCode" placeholder="123456">
          </div>
          <div class="field">
            <label>{{ i18n.t('resetNew') }}</label>
            <input [(ngModel)]="resetNew" type="password" placeholder="••••••••">
          </div>
          <button class="main" (click)="doReset()">{{ i18n.t('resetDone') }}</button>
          @if (resetError) { <p class="err">{{ resetError }}</p> }
          @if (resetOkMsg) { <p class="ok">{{ resetOkMsg }}</p> }
        }

        <button class="link" (click)="mode = 'auth'; resetError = ''; resetOkMsg = ''">{{ i18n.t('back') }}</button>
      }
    </div>
  </div>`,
})
export class Login {
  langs = LANGS;
  langue = 'fr';
  mode: 'auth' | 'reset' = 'auth';
  email = ''; password = ''; signup = false; error = ''; step: 1 | 2 = 1;
  cardName = ''; cardNumber = ''; cardExp = ''; cardCvc = '';
  resetEmail = ''; resetCode = ''; resetNew = ''; shownCode = '';
  resetStep: 1 | 2 = 1; resetError = ''; resetOkMsg = '';

  constructor(private auth: Auth, private router: Router, public i18n: I18nService) {
    this.langue = this.i18n.lang;
  }
  changeLang(code: string) { this.i18n.lang = code; }
  toggle() { this.signup = !this.signup; this.error = ''; this.step = 1; }
  trialDate() {
    return new Date(Date.now() + 60 * 24 * 3600 * 1000).toLocaleDateString('fr-CA');
  }
  startReset() {
    this.mode = 'reset'; this.resetStep = 1;
    this.resetEmail = this.email; this.resetError = ''; this.resetOkMsg = '';
  }
  sendCode() {
    if (!this.resetEmail) { this.resetError = this.i18n.t('fillBoth'); return; }
    const code = this.auth.requestCode(this.resetEmail);
    if (!code) { this.resetError = this.i18n.t('resetNoUser'); return; }
    this.shownCode = code;
    this.resetError = '';
    this.resetStep = 2;
  }
  doReset() {
    if (!this.resetCode || !this.resetNew) { this.resetError = this.i18n.t('fillBoth'); return; }
    const err = this.auth.resetPassword(this.resetEmail, this.resetCode, this.resetNew);
    if (err) { this.resetError = this.i18n.t('resetBad'); return; }
    this.resetError = '';
    this.resetOkMsg = this.i18n.t('resetOk');
    this.email = this.resetEmail;
    this.password = '';
    setTimeout(() => { this.mode = 'auth'; this.resetOkMsg = ''; }, 1500);
  }
  submit() {
    if (this.signup) {
      if (!this.email || !this.password) { this.error = this.i18n.t('fillBoth'); return; }
      this.error = ''; this.step = 2; return;
    }
    if (this.auth.login(this.email, this.password)) {
      this.router.navigate([this.auth.isAdmin() ? '/admin' : '/dashboard']);
    } else this.error = this.i18n.t('badLogin');
  }
  finish() {
    const chiffres = this.cardNumber.replace(/\D/g, '');
    if (this.cardName.length < 3 || chiffres.length < 12 || this.cardExp.length < 4 || this.cardCvc.length < 3) {
      this.error = this.i18n.t('badCard'); return;
    }
    const err = this.auth.register(this.email, this.password);
    if (err) { this.error = err; return; }
    this.auth.login(this.email, this.password);
    this.router.navigate(['/dashboard']);
  }
}
