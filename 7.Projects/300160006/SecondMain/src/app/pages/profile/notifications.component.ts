import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { ApiService } from '../../remote/api.service';
import { hostedUrl } from '../../remote/supabase-http';

interface Notice {
  id: number;
  actor: string;
  kind: 'message' | 'comment' | 'reaction' | 'advice';
  read_at: string | null;
  created_at: string;
}

@Component({
  selector:'sm-notifications',
  imports:[NativeScriptCommonModule],
  schemas:[NO_ERRORS_SCHEMA],
  templateUrl:'./notifications.component.html',
})
export class NotificationsComponent {
  private readonly api = inject(ApiService);
  readonly items = signal<Notice[]>([]);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly descriptions = { message:'a envoyé un message', comment:'a ajouté un commentaire', reaction:'a réagi à votre publication', advice:'a répondu à votre demande de conseils' };

  constructor() { void this.refresh(); }

  async refresh() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const items=hostedUrl
        ? await this.api.hosted<Notice[]>('POST','/rest/v1/rpc/secondmain_notifications',{})
        : await this.api.call<Notice[]>('GET','/notifications');
      this.items.set(items);
    }
    catch (error) { this.error.set(error.message); }
    finally { this.busy.set(false); }
  }

  async mark(item: Notice) {
    if (item.read_at || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const readAt=new Date().toISOString();
      if (hostedUrl) {
        const rows=await this.api.hosted<{id:number}[]>('PATCH','/rest/v1/notifications?select=id&id=eq.'+item.id,{read_at:readAt});
        if (!rows.length) throw new Error('Cette notification est inaccessible.');
      } else {
        await this.api.call('PUT','/notifications/'+item.id+'/read');
      }
      this.items.update(items => items.map(row => row.id === item.id ? {...row,read_at:readAt} : row));
    } catch (error) { this.error.set(error.message); }
    finally { this.busy.set(false); }
  }
}
