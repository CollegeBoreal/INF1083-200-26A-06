import { effect, inject, Injectable, InjectionToken, signal } from '@angular/core';
import type { Account, AuthBackend, Credentials, Registration } from './auth-backend';
import { DemoAuthBackend } from './demo-auth-backend';
import { ApiService, apiUrl } from '../remote/api.service';
import { RestAuthBackend } from '../remote/rest-auth.backend';
import { SupabaseAuthBackend } from '../remote/supabase-auth.backend';
import { hostedUrl } from '../remote/supabase-http';

export const AUTH_BACKEND = new InjectionToken<AuthBackend>('SecondMain AuthBackend', {
  providedIn: 'root',
  factory: () => hostedUrl ? inject(SupabaseAuthBackend) : apiUrl ? inject(RestAuthBackend) : inject(DemoAuthBackend),
});

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly backend = inject(AUTH_BACKEND);
  readonly hostedMode = !!hostedUrl;
  readonly serverMode = !!apiUrl || this.hostedMode;
  readonly canRemoveAccount = !!this.backend.removeAccount;
  private readonly current = signal<Account | null>(null);
  readonly account = this.current.asReadonly();
  private readonly initializing = signal(true);
  readonly loading = this.initializing.asReadonly();
  private readonly working = signal(false);
  readonly busy = this.working.asReadonly();

  constructor() {
    if (this.serverMode) {
      const api = inject(ApiService);
      effect(() => { if (api.expired()) this.current.set(null); });
    }
    void this.restore();
  }

  private async restore() {
    try {
      this.current.set(await this.backend.restoreSession());
    } catch {
      this.current.set(null);
    } finally {
      this.initializing.set(false);
    }
  }

  async signIn(credentials: Credentials) {
    await this.run(async () => this.current.set(await this.backend.signIn(credentials)));
  }

  async openSample(email: string) {
    if (!(this.backend instanceof DemoAuthBackend)) return;
    const demo = this.backend;
    await this.run(async () => this.current.set(await demo.openSample(email)));
  }

  async register(registration: Registration) {
    await this.run(async () => this.current.set(await this.backend.register(registration)));
  }

  async recoverPassword(email: string) {
    return this.run(() => this.backend.recoverPassword(email));
  }

  async signOut() {
    await this.run(async () => {
      await this.backend.signOut();
      this.current.set(null);
    });
  }

  async resetPassword(token: string, password: string) {
    await this.run(() => this.backend.resetPassword(token, password));
  }

  async changePassword(current: string, password: string) {
    await this.run(() => this.backend.changePassword(current, password));
  }

  async removeAccount(password: string) {
    await this.run(async () => {
      await this.backend.removeAccount(password);
      this.current.set(null);
    });
  }

  private async run<T>(action: () => Promise<T>) {
    if (this.working() || this.initializing()) throw new Error('Une action est déjà en cours.');
    this.working.set(true);
    try {
      return await action();
    } finally {
      this.working.set(false);
    }
  }
}
