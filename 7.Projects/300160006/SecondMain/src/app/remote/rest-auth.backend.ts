import { inject, Injectable } from '@angular/core';
import type { Account, AuthBackend, Credentials, Registration } from '../auth/auth-backend';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class RestAuthBackend implements AuthBackend {
  private readonly api = inject(ApiService);
  async restoreSession() {
    return this.api.restore() ? this.api.call<Account>('GET','/auth/session') : null;
  }
  private async authenticate(route: string, data: Registration | Credentials) {
    const response = await this.api.call<{ account: Account; token: string }>('POST',route,data);
    this.api.save(response.token);
    return response.account;
  }
  signIn(credentials: Credentials) { return this.authenticate('/auth/login',credentials); }
  register(registration: Registration) { return this.authenticate('/auth/register',registration); }
  async recoverPassword(email: string) {
    const { message } = await this.api.call<{message:string}>('POST','/auth/recover',{email});
    return { available:true,message };
  }
  resetPassword(token: string, password: string) { return this.api.call<void>('POST','/auth/reset',{token,password}); }
  changePassword(currentPassword: string, password: string) { return this.api.call<void>('PUT','/auth/password',{currentPassword,password}); }
  async removeAccount(password: string) {
    await this.api.call('DELETE','/auth/account',{password});
    this.api.clear();
  }
  async signOut() {
    await this.api.call('POST','/auth/logout');
    this.api.clear();
  }
}
