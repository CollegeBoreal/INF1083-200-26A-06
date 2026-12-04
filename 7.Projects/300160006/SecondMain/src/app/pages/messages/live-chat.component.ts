import { Component, DestroyRef, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { Http } from '@nativescript/core';

declare const SECONDMAIN_SUPABASE_URL: string;
declare const SECONDMAIN_SUPABASE_PUBLISHABLE_KEY: string;
const base = SECONDMAIN_SUPABASE_URL;
const publishable = SECONDMAIN_SUPABASE_PUBLISHABLE_KEY;
export const hostedChatEnabled = !!base && !!publishable;
interface Entry { id: number; sender_id: string; body: string; }
interface Session { access_token: string; user: { id: string }; }

@Component({
  selector: 'sm-live-chat', imports: [NativeScriptCommonModule], schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './live-chat.component.html', styleUrl: './messages.css'
})
export class LiveChatComponent {
  readonly signedIn = signal(false);
  readonly code = signal('');
  readonly thread = signal('');
  readonly rows = signal<Entry[]>([]);
  readonly error = signal('');
  readonly busy = signal(false);
  readonly draft = signal('');
  email = '';
  password = '';
  invitation = '';
  actor = '';
  private token = '';
  private polling = false;
  private readonly lifecycle = inject(DestroyRef);

  constructor() {
    const timer = setInterval(() => {
      if (this.token && !this.busy() && !this.polling && (this.thread() || this.code())) {
        this.polling = true;
        void this.refresh().catch(e => this.error.set(e.message)).finally(() => this.polling = false);
      }
    }, 2000);
    this.lifecycle.onDestroy(() => { clearInterval(timer); this.token = ''; this.password = ''; });
  }

  private async request<T>(route: string, data?: object): Promise<T> {
    const headers: Record<string,string> = { apikey: publishable, 'Content-Type': 'application/json' };
    if (this.token) headers.Authorization = 'Bearer ' + this.token;
    const reply = await Http.request({url:base+route, method:data ? 'POST' : 'GET', headers,
      content:data ? JSON.stringify(data) : undefined, timeout:12000, dontFollowRedirects:true});
    if (reply.statusCode < 200 || reply.statusCode >= 300) {
      if (reply.statusCode === 401 && this.token) {
        this.token = ''; this.signedIn.set(false); this.rows.set([]); this.thread.set(''); this.code.set('');
        throw new Error('Session expirée. Reconnecte-toi.');
      }
      let message = 'Connexion impossible. Vérifie le réseau et réessaie.';
      try { const detail = reply.content.toJSON(); message = detail.message || detail.msg || message; } catch {}
      throw new Error(message);
    }
    return reply.content.toJSON() as T;
  }

  private async action(fn: () => Promise<void>) {
    if (this.busy()) return;
    this.busy.set(true); this.error.set('');
    try { await fn(); } catch (e) { this.error.set(e.message || 'Action impossible. Réessaie.'); }
    finally { this.busy.set(false); }
  }

  login(register: boolean) {
    return this.action(async () => {
      const session = await this.request<Session>(register ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password',
        {email:this.email.trim(),password:this.password});
      if (!session.access_token) throw new Error('Connexion non établie. Essaie de te connecter.');
      this.token = session.access_token; this.actor = session.user.id; this.password = ''; this.signedIn.set(true);
    });
  }

  pair(join: boolean) {
    return this.action(async () => {
      const result = await this.request<{thread?:string;code?:string}>('/rest/v1/rpc/presentation_pair',
        {invitation:join ? this.invitation.trim().toUpperCase() : null});
      this.code.set(result.code || this.invitation.trim().toUpperCase()); this.thread.set(result.thread || '');
      await this.refresh();
    });
  }

  private async refresh() {
    if (!this.thread() && this.code()) {
      const result = await this.request<{thread?:string}>('/rest/v1/rpc/presentation_pair',{invitation:this.code()});
      if (result.thread) this.thread.set(result.thread);
    }
    if (this.thread()) {
      const rows = await this.request<Entry[]>('/rest/v1/messages?select=id,sender_id,body&conversation_id=eq.'+
        encodeURIComponent(this.thread())+'&order=id.desc&limit=50');
      this.rows.set(rows.reverse());
    }
  }

  send() {
    return this.action(async () => {
      const body = this.draft().trim();
      if (!body) return;
      await this.request('/rest/v1/rpc/secondmain_send_text',{thread_id:this.thread(),message_text:body});
      if (this.draft().trim()===body) this.draft.set('');
      await this.refresh();
    });
  }
}
