import { inject, Injectable } from '@angular/core';
import { ApplicationSettings, File, path } from '@nativescript/core';
import { AuthService } from '../auth/auth.service';
import { LEGACY_ACCOUNT_ID } from '../auth/auth-backend';
import { accountPhotosPath } from '../auth/account-storage';
import type { Conversation, MessageContent, MessagingBackend } from '../models/messaging';
import { SharedContentService } from './shared-content.service';

type Entry = MessageContent & { id: number; sender: string; sentAt: number };
interface Thread {
  id: string;
  buyer: string;
  seller: string;
  article: Conversation['article'];
  names: Record<string, string>;
  read: Record<string, number>;
  messages: Entry[];
  reports: { reporter: string; recipient: string; reason: string; sentAt: number }[];
}
interface Data {
  threads: Thread[];
  blocks: { actor: string; target: string }[];
}
const KEY = 'secondmain.messages.v1';

@Injectable({ providedIn: 'root' })
export class LocalMessagingBackend implements MessagingBackend {
  private readonly auth = inject(AuthService);
  private readonly shared = inject(SharedContentService);

  private actor() {
    const account = this.auth.account();
    if (!account) throw new Error('Connectez-vous pour accéder aux messages.');
    return account;
  }

  private load(): Data {
    try {
      return JSON.parse(ApplicationSettings.getString(KEY, '{"threads":[],"blocks":[]}'));
    } catch {
      throw new Error('La messagerie locale est momentanément indisponible.');
    }
  }

  private save(data: Data) {
    ApplicationSettings.setString(KEY, JSON.stringify(data));
  }

  private includes(thread: Thread, actor: string) {
    return thread.buyer === actor || thread.seller === actor;
  }

  private other(thread: Thread, actor: string) {
    return thread.buyer === actor ? thread.seller : thread.buyer;
  }

  private thread(data: Data, id: string, actor: string) {
    // Chaque opération contrôle la session même si un identifiant est connu.
    const thread = data.threads.find(item => item.id === id && this.includes(item, actor));
    if (!thread) throw new Error('Cette conversation est indisponible.');
    return thread;
  }

  private blocked(data: Data, actor: string, target: string) {
    return data.blocks.some(block => block.actor === actor && block.target === target);
  }

  private contact(id: string, fallback: string): Conversation['recipient'] {
    const key = id === LEGACY_ACCOUNT_ID ? 'secondmain.local.v1' : 'secondmain.account.v1.' + id;
    try {
      const { profile } = JSON.parse(ApplicationSettings.getString(key, '{}'));
      const photo = typeof profile?.photo === 'string' ? profile.photo : '';
      return {
        name: profile?.name?.trim() || fallback,
        photo: photo && (photo.startsWith('~/') || File.exists(photo)) ? photo : '',
      };
    } catch {
      return { name: fallback, photo: '' };
    }
  }

  private view(data: Data, thread: Thread, actor: string): Conversation {
    const target = this.other(thread, actor);
    const blockedByMe = this.blocked(data, actor, target);
    return {
      id: thread.id,
      recipient: this.contact(target, thread.names[target]),
      article: thread.article,
      messages: thread.messages.map(({ sender, ...message }) => ({ ...message, outgoing: sender === actor })),
      unread: thread.messages.filter(item => item.sender !== actor && item.id > (thread.read[actor] ?? 0)).length,
      blockedByMe,
      canSend: !blockedByMe && !this.blocked(data, target, actor),
      reported: thread.reports.some(report => report.reporter === actor),
    };
  }

  async list() {
    const actor = this.actor().id;
    const data = this.load();
    return data.threads.filter(thread => this.includes(thread, actor) && thread.messages.length)
      .map(thread => this.view(data, thread, actor))
      .sort((a, b) => b.messages.at(-1).sentAt - a.messages.at(-1).sentAt);
  }

  async start(articleId: number) {
    const account = this.actor();
    const data = this.load();
    const listing = this.shared.state().articles.find(article => article.id === articleId);
    if (!listing || listing.ownerId === account.id) throw new Error('Ce vendeur est indisponible.');
    const seller = listing.ownerId;
    const id = [articleId, account.id, seller].join(':');
    let thread = data.threads.find(item => item.id === id);
    if (!thread) {
      if (this.blocked(data, account.id, seller) || this.blocked(data, seller, account.id)) {
        throw new Error('La messagerie est indisponible avec cette personne.');
      }
      thread = {
        id, buyer: account.id, seller,
        names: { [account.id]: account.firstName + ' ' + account.lastName, [seller]: listing.seller || 'Vendeur TerangaEco' },
        article: { id: articleId, name: listing.name, price: listing.price, exchange: listing.type === 'Échange' },
        messages: [], read: {}, reports: [],
      };
      data.threads.push(thread);
      this.save(data);
    }
    return this.view(data, thread, account.id);
  }

  async get(id: string) {
    const actor = this.actor().id;
    const data = this.load();
    return this.view(data, this.thread(data, id, actor), actor);
  }

  async read(id: string, through: number) {
    const actor = this.actor().id;
    const data = this.load();
    const thread = this.thread(data, id, actor);
    if (!Number.isSafeInteger(through)) return;
    const read = Math.min(through, thread.messages.at(-1)?.id ?? 0);
    if (read <= (thread.read[actor] ?? 0)) return;
    thread.read[actor] = read;
    this.save(data);
  }

  async send(id: string, content: MessageContent) {
    const actor = this.actor().id;
    const data = this.load();
    const thread = this.thread(data, id, actor);
    const target = this.other(thread, actor);
    if (this.blocked(data, actor, target) || this.blocked(data, target, actor)) {
      throw new Error('L’envoi est indisponible avec cette personne.');
    }
    const text = content.text?.trim();
    const photo = content.photo;
    if (photo) {
      const folder = path.join(accountPhotosPath(actor), 'messages');
      const file = photo.slice(folder.length + 1);
      if (!/^[0-9a-f-]{36}\.jpg$/i.test(file) || photo !== path.join(folder, file) || !File.exists(photo)) {
        throw new Error('Cette photo est indisponible.');
      }
    }
    if ((!text && !photo) || (text?.length ?? 0) > 2000) throw new Error('Saisissez un message de 2 000 caractères maximum.');
    thread.messages.push({ id: (thread.messages.at(-1)?.id ?? 0) + 1, sender: actor, sentAt: Date.now(), text, photo });
    this.save(data);
  }

  async block(id: string, blocked: boolean) {
    const actor = this.actor().id;
    const data = this.load();
    const target = this.other(this.thread(data, id, actor), actor);
    data.blocks = data.blocks.filter(item => item.actor !== actor || item.target !== target);
    if (blocked) data.blocks.push({ actor, target });
    this.save(data);
  }

  async report(id: string, reason: string) {
    const actor = this.actor().id;
    const data = this.load();
    const thread = this.thread(data, id, actor);
    const value = reason.trim();
    if (!value || value.length > 500) throw new Error('Saisissez un motif de 500 caractères maximum.');
    if (thread.reports.some(report => report.reporter === actor)) return;
    thread.reports.push({ reporter: actor, recipient: this.other(thread, actor), reason: value, sentAt: Date.now() });
    this.save(data);
  }
}
