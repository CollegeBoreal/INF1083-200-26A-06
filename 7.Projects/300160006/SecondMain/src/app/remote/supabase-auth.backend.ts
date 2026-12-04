import { inject, Injectable } from '@angular/core';
import { AuthFailure, type Account, type AuthBackend, type Credentials, type Registration } from '../auth/auth-backend';
import { ApiService } from './api.service';
import { hostedRequest, type HostedSession } from './supabase-http';

@Injectable({providedIn:'root'})
export class SupabaseAuthBackend implements AuthBackend {
  private readonly api=inject(ApiService);
  private recoveryEmail='';
  private account(user: HostedSession['user']): Account {
    return {
      id:user.id, email:user.email, firstName:user.user_metadata?.first_name || 'Membre',
      lastName:user.user_metadata?.last_name || '',
    };
  }

  private async authenticate(route: string, data: object) {
    const result=await hostedRequest<HostedSession>('POST',route,'',data);
    this.api.saveHosted(result);
    return this.account(result.user);
  }

  async restoreSession() {
    if (!this.api.restore()) return null;
    const session=await this.api.getHostedSession();
    return this.account(session.user);
  }

  signIn(credentials: Credentials) {
    return this.authenticate('/auth/v1/token?grant_type=password',credentials);
  }

  register(input: Registration) {
    return this.authenticate('/auth/v1/signup',{
      email:input.email,password:input.password,data:{first_name:input.firstName.trim(),last_name:input.lastName.trim()},
    });
  }

  async signOut() {
    try { await this.api.hosted('POST','/auth/v1/logout?scope=local'); }
    catch { /* La déconnexion locale reste possible après une coupure réseau. */ }
    finally { this.api.clear(); }
  }

  async changePassword(currentPassword: string, password: string) {
    const current=await this.api.getHostedSession();
    const fresh=await hostedRequest<HostedSession>('POST','/auth/v1/token?grant_type=password','',
      {email:current.user.email,password:currentPassword});
    this.api.saveHosted(fresh);
    await this.api.hosted('PUT','/auth/v1/user',{password});
  }

  async recoverPassword(email: string) {
    await hostedRequest('POST','/auth/v1/recover','',{email});
    this.recoveryEmail=email;
    return {available:true,message:'Consultez votre courriel de récupération et saisissez le code si le modèle du projet le fournit.'};
  }

  async resetPassword(token: string, password: string) {
    if (!this.recoveryEmail) throw new AuthFailure('Demandez d’abord un code de récupération.');
    const session=await hostedRequest<HostedSession>('POST','/auth/v1/verify','',
      {email:this.recoveryEmail,token,type:'recovery'});
    await hostedRequest('PUT','/auth/v1/user',session.access_token,{password});
    this.recoveryEmail='';
  }
}
