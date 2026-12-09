import { File } from '@nativescript/core';
import { inject, Injectable } from '@angular/core';
import type { Conversation, MessageContent, MessagingBackend } from '../models/messaging';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class RestMessagingBackend implements MessagingBackend {
  private readonly api = inject(ApiService);
  private route(id: string) { return '/conversations/' + encodeURIComponent(id); }

  private async images(thread: Conversation) {
    if (thread.recipient.photo) thread.recipient.photo = await this.api.photo(thread.recipient.photo);
    await Promise.all(thread.messages.map(async message => {
      if (message.photo) message.photo = await this.api.photo(message.photo);
    }));
    return thread;
  }
  async list() { return Promise.all((await this.api.call<Conversation[]>('GET','/conversations')).map(thread => this.images(thread))); }
  async get(id: string) { return this.images(await this.api.call<Conversation>('GET',this.route(id))); }
  async start(articleId: number) { return this.images(await this.api.call<Conversation>('POST','/conversations',{articleId})); }
  async read(id: string, through: number) {
    if (through) await this.api.call('PUT',this.route(id) + '/read',{through});
  }
  async send(id: string, content: MessageContent) {
    await this.api.call('POST',this.route(id) + '/messages',{text:content.text},content.photo);
    if (content.photo && File.exists(content.photo)) File.fromPath(content.photo).removeSync(() => {});
  }
  async block(id: string, blocked: boolean) { await this.api.call('PUT',this.route(id) + '/block',{blocked}); }
  async report(id: string, reason: string) { await this.api.call('POST',this.route(id) + '/report',{reason}); }
}
