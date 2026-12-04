import { inject, Injectable } from '@angular/core';
import { ApplicationSettings } from '@nativescript/core';
import type { Conversation, MessageContent, MessagingBackend } from '../models/messaging';
import { ApiService } from './api.service';

type Thread = { id:string; listing_id:number; buyer_id:string; seller_id:string };
type Row = { id:number; sender_id:string; body:string; sent_at:string };

@Injectable({providedIn:'root'})
export class SupabaseMessagingBackend implements MessagingBackend {
  private readonly api=inject(ApiService);
  private request<T>(path: string) { return this.api.hosted<T>('GET','/rest/v1/'+path); }

  private async view(thread: Thread): Promise<Conversation> {
    const {user}=await this.api.getHostedSession();
    const id=encodeURIComponent(thread.id);
    const [messages, listings, photos, status]=await Promise.all([
      this.request<Row[]>('messages?select=id,sender_id,body,sent_at&conversation_id=eq.'+id+'&order=id.desc&limit=100'),
      this.request<{id:number;title:string;price:number;transaction_type:string}[]>('listings?select=id,title,price,transaction_type&id=eq.'+thread.listing_id),
      this.request<{id:string;message_id:number}[]>('photos?select=id,message_id&message_id=not.is.null&limit=500'),
      this.api.hosted<Pick<Conversation,'canSend' | 'blockedByMe' | 'reported'>>(
        'POST','/rest/v1/rpc/secondmain_thread_status',{thread_id:thread.id}),
    ]);
    const listing=listings[0];
    const through=ApplicationSettings.getNumber(this.readKey(user.id,thread.id),0);
    return {
      id:thread.id,recipient:{name:thread.buyer_id===user.id?'Vendeur TerangaEco':'Acheteur TerangaEco',photo:''},
      article:{id:thread.listing_id,name:listing?.title || 'Conversation TerangaEco',price:listing?.price ?? 0,exchange:listing?.transaction_type==='swap'},
      unread:messages.filter(m=>m.id>through && m.sender_id!==user.id).length,
      messages:await Promise.all(messages.reverse().map(async m=>({
        id:m.id,text:m.body,photo:await this.api.photo(photos.find(p=>p.message_id===m.id)?.id),
        outgoing:m.sender_id===user.id,sentAt:Date.parse(m.sent_at),
      }))),
      ...status,
    };
  }

  private readKey(user: string,id: string) { return 'secondmain.supabase.read.'+user+'.'+id; }

  async list() {
    const rows=await this.request<Thread[]>('conversations?select=id,listing_id,buyer_id,seller_id&limit=100');
    return Promise.all(rows.map(row=>this.view(row)));
  }

  async get(id: string) {
    const [row]=await this.request<Thread[]>('conversations?select=id,listing_id,buyer_id,seller_id&id=eq.'+encodeURIComponent(id));
    if (!row) throw new Error('Conversation introuvable.');
    return this.view(row);
  }

  async start(articleId: number) {
    const id=await this.api.hosted<string>('POST','/rest/v1/rpc/secondmain_start_conversation',{listing_key:articleId});
    return this.get(id);
  }

  async read(id: string, through: number) {
    const {user}=await this.api.getHostedSession();
    const key=this.readKey(user.id,id);
    ApplicationSettings.setNumber(key,Math.max(through,ApplicationSettings.getNumber(key,0)));
  }

  async send(id: string, message: MessageContent) {
    if (message.photo) {
      const photo=await this.api.uploadHostedPhoto(message.photo);
      await this.api.hosted('POST','/rest/v1/rpc/secondmain_send_photo',{
        thread_id:id,message_text:message.text ?? null,photo_key:photo,
      });
      return;
    }
    await this.api.hosted('POST','/rest/v1/rpc/secondmain_send_text',{thread_id:id,message_text:message.text});
  }

  async block(id: string, blocked: boolean) {
    await this.api.hosted('POST','/rest/v1/rpc/secondmain_block_thread',{thread_id:id,blocked});
  }
  async report(id: string, reason: string) {
    await this.api.hosted('POST','/rest/v1/rpc/secondmain_report',{thread_id:id,post_key:null,explanation:reason});
  }
}
