import { Component, DestroyRef, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { Dialogs, File, ScrollView } from '@nativescript/core';
import type { MessageContent } from '../../models/messaging';
import { MessagingService } from '../../services/messaging.service';
import { PhotosService } from '../../services/photos.service';
import { icon, info, prompt } from '../../shared/ui-helpers';

@Component({
  selector: 'sm-conversation',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './conversation.component.html',
  styleUrl: './messages.css',
})
export class ConversationComponent {
  private readonly messages = inject(MessagingService);
  private readonly photos = inject(PhotosService);
  private readonly lifetime = inject(DestroyRef);
  readonly thread = this.messages.active;
  readonly draft = signal('');
  readonly busy = signal(false);
  readonly avatar = icon('person');
  private view?: ScrollView;
  private pendingScroll = true;

  dateLabel(time: number) {
    const date = new Date(time);
    // Le moteur JavaScript Android peut fonctionner sans Intl.
    const digits = (value: number) => String(value).padStart(2, '0');
    return date.getFullYear() + '-' + digits(date.getMonth() + 1) + '-' + digits(date.getDate()) +
      ' · ' + digits(date.getHours()) + ':' + digits(date.getMinutes());
  }

  layout(event: { object: ScrollView }) {
    this.view = event.object;
    if (!this.pendingScroll) return;
    this.pendingScroll = false;
    this.scrollToLatest();
  }

  private scrollToLatest() {
    // Attend la mesure des nouvelles bulles avant de déplacer l’historique.
    setTimeout(() => {
      if (!this.lifetime.destroyed && this.view) this.view.scrollToVerticalOffset(this.view.scrollableHeight, false);
    }, 100);
  }

  async sendText() {
    const text = this.draft().trim();
    if (!text || this.busy()) return;
    this.busy.set(true);
    try {
      await this.deliver({ text });
      if (this.draft().trim() === text) this.draft.set('');
      await this.messages.refresh();
      this.scrollToLatest();
    } catch (error) {
      if (!this.lifetime.destroyed) info('Messages', error.message);
    } finally {
      this.busy.set(false);
    }
  }

  async sendPhoto() {
    if (this.busy()) return;
    this.busy.set(true);
    let photo: string | undefined;
    let sent = false;
    try {
      photo = await this.photos.pick('messages');
      if (!photo || this.lifetime.destroyed) return;
      await this.deliver({ photo });
      sent = true;
      await this.messages.refresh();
      this.scrollToLatest();
    } catch (error) {
      if (!this.lifetime.destroyed) info('Messages', error.message);
    } finally {
      if (photo && !sent && File.exists(photo)) File.fromPath(photo).removeSync(error => console.warn(error.message));
      this.busy.set(false);
    }
  }

  private async deliver(content: MessageContent) {
    const thread = this.thread();
    if (!thread?.canSend) throw new Error('L’envoi est indisponible avec cette personne.');
    await this.messages.send(thread.id, content);
  }

  async actions() {
    const thread = this.thread();
    if (!thread || this.busy()) return;
    this.busy.set(true);
    try {
      const label = thread.blockedByMe ? 'Débloquer' : 'Bloquer';
      const report = 'Signaler';
      const choice = await Dialogs.action('Conversation', 'Annuler', thread.reported ? [label] : [label, report]);
      if (this.lifetime.destroyed) return;
      if (choice === label && await Dialogs.confirm({
        title: label + ' cette personne ?', message: thread.blockedByMe
          ? 'Vous pourrez échanger à nouveau si cette personne ne vous a pas bloqué.'
          : 'Les envois seront désactivés pour vous deux. L’historique restera accessible.',
        okButtonText: label, cancelButtonText: 'Annuler',
      }) && !this.lifetime.destroyed) {
        await this.messages.block(thread.id, !thread.blockedByMe);
      } else if (choice === report) {
        const reason = await prompt('Motif du signalement');
        if (reason && !this.lifetime.destroyed) {
          await this.messages.report(thread.id, reason);
          info('Signalement', 'Votre signalement a été enregistré.');
        }
      }
    } catch (error) {
      if (!this.lifetime.destroyed) info('Messages', error.message);
    } finally {
      this.busy.set(false);
    }
  }
}
