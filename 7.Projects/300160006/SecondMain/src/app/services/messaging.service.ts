import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import type { Conversation, MessageContent, MessagingBackend } from '../models/messaging';
import { LocalMessagingBackend } from './local-messaging.backend';
import { apiUrl } from '../remote/api.service';
import { RestMessagingBackend } from '../remote/rest-messaging.backend';
import { SupabaseMessagingBackend } from '../remote/supabase-messaging.backend';
import { hostedUrl } from '../remote/supabase-http';

export const MESSAGING_BACKEND = new InjectionToken<MessagingBackend>('SecondMain MessagingBackend', {
  providedIn: 'root',
  factory: () => hostedUrl ? inject(SupabaseMessagingBackend) : apiUrl ? inject(RestMessagingBackend) : inject(LocalMessagingBackend),
});

@Injectable()
export class MessagingService {
  private readonly auth = inject(AuthService);
  private readonly accountId = this.auth.account()?.id;
  private readonly backend = inject(MESSAGING_BACKEND);
  private readonly entries = signal<Conversation[]>([]);
  private readonly current = signal<Conversation | undefined>(undefined);
  readonly conversations = this.entries.asReadonly();
  readonly active = this.current.asReadonly();
  readonly unread = computed(() => this.entries().reduce((total, thread) => total + thread.unread, 0));

  get validSession() {
    return !!this.accountId && this.auth.account()?.id === this.accountId;
  }

  private checkSession() {
    if (!this.validSession) throw new Error('La session a changé. Reconnectez-vous pour accéder aux messages.');
  }

  private revision = 0;

  async refresh(markActive = false) {
    this.checkSession();
    const revision = ++this.revision;
    const entries = await this.backend.list();
    if (!this.validSession || this.revision !== revision) return;
    const id = this.active()?.id;
    if (id) {
      const active = entries.find(thread => thread.id === id) ?? await this.backend.get(id);
      if (!this.validSession || this.revision !== revision) return;
      if (markActive && active.unread && this.active()?.id === id) {
        await this.backend.read(id,active.messages.at(-1)?.id ?? 0);
        active.unread = 0;
      }
      if (!this.validSession || this.revision !== revision) return;
      if (this.active()?.id === id) this.current.set(active);
    }
    this.entries.set(entries);
  }

  async start(articleId: number) {
    this.checkSession();
    const thread = await this.backend.start(articleId);
    this.checkSession();
    await this.open(thread);
  }

  async open(thread: Conversation) {
    this.checkSession();
    await this.backend.read(thread.id, thread.messages.at(-1)?.id ?? 0);
    this.checkSession();
    this.current.set(await this.backend.get(thread.id));
    await this.refresh();
  }

  async send(id: string, content: MessageContent) {
    this.checkSession();
    await this.backend.send(id, content);
  }

  async block(id: string, blocked: boolean) {
    this.checkSession();
    await this.backend.block(id, blocked);
    await this.refresh();
  }

  async report(id: string, reason: string) {
    this.checkSession();
    await this.backend.report(id, reason);
    const thread = this.active();
    if (thread?.id === id) this.current.set({ ...thread, reported: true });
  }
}
