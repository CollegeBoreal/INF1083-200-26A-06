import { Component, computed, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import type { Conversation } from '../../models/messaging';
import { NavigationState } from '../../navigation.state';
import { MessagingService } from '../../services/messaging.service';
import { icon, info, normalize } from '../../shared/ui-helpers';

@Component({
  selector: 'sm-messages',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './messages.component.html',
  styleUrl: './messages.css',
})
export class MessagesComponent {
  private readonly messages = inject(MessagingService);
  private readonly navigation = inject(NavigationState);
  readonly query = signal('');
  readonly avatar = icon('person');
  readonly busy = signal(false);
  readonly filtered = computed(() => {
    const query = normalize(this.query());
    return this.messages.conversations().filter(thread => normalize(
      thread.recipient.name + ' ' + thread.article.name + ' ' + (thread.messages.at(-1)?.text ?? '')
    ).includes(query));
  });

  async open(thread: Conversation) {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await this.messages.open(thread);
      if (this.messages.validSession && this.navigation.screen() === 'Messages') this.navigation.open('Conversation');
    } catch (error) {
      info('Messages', error.message);
    } finally {
      this.busy.set(false);
    }
  }
}
