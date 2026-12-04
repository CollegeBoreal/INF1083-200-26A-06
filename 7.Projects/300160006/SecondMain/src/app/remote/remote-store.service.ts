import { inject, Injectable } from '@angular/core';
import { Article, CATS, Garment, Outfit, Post, Profile, Room, TOPICS } from '../models/models';
import { ApiService } from './api.service';
import { HostedFailure, hostedUrl } from './supabase-http';

interface ListingRow {
  id: number; owner_id: string; category_id: number; title: string; description: string;
  condition_label: string; city: string; transaction_type: 'swap' | 'sale'; status: string;
  price: number; seller: string; photos: string[] | null; size: string | null;
}
interface PostRow {
  id: number; author_id: string; author: string; body: string; topic: string; created_at: string;
  likes: number; liked: number; saved: number; photos: string[] | null; advice_requested: number;
}
interface GarmentRow { id: number; name: string; kind: string; color: string; season: string; photo?: string }
interface RoomRow { id: number; name: string; room: string; style: string; photo?: string }
interface OutfitRow { id: number; name: string; garments: number[] | null }
interface ProfileRow { display_name: string; city: string; bio: string; photo?: string }
interface HostedPost extends Omit<PostRow, 'liked' | 'saved' | 'advice_requested'> {
  liked: boolean; saved: boolean; advice_requested: boolean; comments: string[];
}
const serverTopics = ['fashion', 'decor', 'general', 'diy', 'object'];
const mobileTopics = [...TOPICS,'Objets'];

@Injectable({ providedIn: 'root' })
export class RemoteStore {
  private readonly api = inject(ApiService);

  async load(owner: string) {
    if (hostedUrl) return this.loadHosted(owner);
    const [profile, market, favorites, feed, garments, outfits, rooms, ideas] = await Promise.all([
      this.api.call<ProfileRow>('GET','/users/me'),
      this.api.call<ListingRow[]>('GET','/listings'),
      this.api.call<ListingRow[]>('GET','/favorites'),
      this.api.call<PostRow[]>('GET','/posts'),
      this.api.call<GarmentRow[]>('GET','/garments'),
      this.api.call<OutfitRow[]>('GET','/outfits'),
      this.api.call<RoomRow[]>('GET','/inspirations'),
      this.api.call<{ label: string }[]>('GET','/design-ideas'),
    ]);
    const wardrobe: Garment[] = await Promise.all(garments.map(async ({ kind, photo, ...item }) => ({
      ...item, type:kind, photo:await this.api.photo(photo),
    })));
    const rows = new Map([...market, ...favorites].map(row => [row.id,row]));
    const articles: Article[] = await Promise.all([...rows.values()].map(async row => ({
      id:row.id, name:row.title, price:row.price ?? 0, state:row.condition_label, cat:CATS[row.category_id - 1],
      type:row.transaction_type === 'swap' ? 'Échange' : 'Vente', desc:row.description, city:row.city,
      photos:(await Promise.all((row.photos ?? []).map(id => this.api.photo(id)))).filter(Boolean),
      seller:row.seller, sellerId:row.owner_id, size:row.size, own:row.owner_id === owner, sold:row.status !== 'available',
    })));
    const posts: Post[] = await Promise.all(feed.map(async row => ({
      id:row.id, author:row.author, text:row.body, topic:mobileTopics[serverTopics.indexOf(row.topic)], createdAt:Date.parse(row.created_at),
      photo:await this.api.photo(row.photos?.[0]), likes:row.likes, liked:!!row.liked, own:row.author_id === owner,
      saved:!!row.saved, advice:!!row.advice_requested, comments:(await this.api.call<{author:string; body:string}[]>('GET','/posts/'+row.id+'/comments'))
        .map(item => item.author + ' · ' + item.body),
    })));
    return {
      profile: { name:profile.display_name, city:profile.city, bio:profile.bio, photo:await this.api.photo(profile.photo) },
      articles, favorites:favorites.map(item => item.id), posts, wardrobe, savedSharedPosts:[],
      outfits:outfits.map(row => ({ id:row.id, name:row.name, pieces:(row.garments ?? []).flatMap(id => wardrobe.filter(item => item.id === id)) })),
      rooms:await Promise.all(rooms.map(async row => ({ id:row.id,name:row.name,type:row.room,style:row.style,photo:await this.api.photo(row.photo) }))),
      ideas:ideas.map(item => item.label),
    };
  }

  private async loadHosted(owner: string) {
    const session=await this.api.getHostedSession();
    const [profiles,listings,categories,pictures,community,garments,outfits,items,rooms,ideas]=await Promise.all([
      this.api.hosted<ProfileRow[]>('GET','/rest/v1/users?select=display_name,city,bio&id=eq.'+owner),
      this.api.hosted<ListingRow[]>('GET','/rest/v1/listings?select=id,owner_id,category_id,title,description,condition_label,city,transaction_type,status,price,size&order=id.desc&limit=100'),
      this.api.hosted<{id:number;name:string}[]>('GET','/rest/v1/categories?select=id,name'),
      this.api.hosted<{id:string;listing_id:number | null;profile_id:string | null;post_id:number | null;garment_id:number | null;inspiration_id:number | null}[]>('GET','/rest/v1/photos?select=id,listing_id,profile_id,post_id,garment_id,inspiration_id&limit=500'),
      this.loadHostedCommunity(),
      this.api.hosted<GarmentRow[]>('GET','/rest/v1/garments?select=id,name,kind,color,season'),
      this.api.hosted<OutfitRow[]>('GET','/rest/v1/outfits?select=id,name'),
      this.api.hosted<{outfit_id:number;garment_id:number}[]>('GET','/rest/v1/outfit_items?select=outfit_id,garment_id'),
      this.api.hosted<RoomRow[]>('GET','/rest/v1/inspirations?select=id,name,room,style'),
      this.api.hosted<{label:string}[]>('GET','/rest/v1/secondmain_saved_decor?select=label'),
    ]);
    const articles: Article[]=await Promise.all(listings.map(async row=>({
      id:row.id,name:row.title,price:row.price ?? 0,state:row.condition_label,
      cat:categories.find(category=>category.id===row.category_id)?.name || 'Autres objets',
      type:row.transaction_type==='swap'?'Échange':'Vente',desc:row.description,city:row.city,
      photos:(await Promise.all(pictures.filter(p=>p.listing_id===row.id).map(p=>this.api.photo(p.id)))).filter(Boolean),
      seller:'Vendeur TerangaEco',sellerId:row.owner_id,size:row.size,own:row.owner_id===owner,sold:row.status!=='available',
    })));
    const account=session.user.user_metadata;
    const row=profiles[0];
    const name=row?.display_name || [account?.first_name,account?.last_name].filter(Boolean).join(' ') || 'Membre';
    const profile={name,city:row?.city || '',bio:row?.bio || '',photo:await this.api.photo(pictures.find(p=>p.profile_id===owner)?.id)};
    const posts: Post[] = await Promise.all(community.feed.map(async post => ({
      id:post.id, author:post.author, text:post.body, topic:mobileTopics[serverTopics.indexOf(post.topic)] || 'Conseils',
      createdAt:Date.parse(post.created_at), photo:await this.api.photo(pictures.find(photo=>photo.post_id===post.id)?.id),
      likes:post.likes, liked:post.liked, own:post.author_id===owner, saved:post.saved,
      advice:post.advice_requested, comments:post.comments,
    })));
    const wardrobe: Garment[]=await Promise.all(garments.map(async row=>({
      id:row.id,name:row.name,type:row.kind,color:row.color,season:row.season,
      photo:await this.api.photo(pictures.find(photo=>photo.garment_id===row.id)?.id),
    })));
    return {
      profile,articles,favorites:community.favorites,posts,wardrobe,savedSharedPosts:[],
      outfits:outfits.map(row=>({
        id:row.id,name:row.name,pieces:wardrobe.filter(garment=>items.some(item=>item.outfit_id===row.id && item.garment_id===garment.id)),
      })),
      rooms:await Promise.all(rooms.map(async row=>({
        id:row.id,name:row.name,type:row.room,style:row.style,
        photo:await this.api.photo(pictures.find(photo=>photo.inspiration_id===row.id)?.id),
      }))),
      ideas:ideas.map(item=>item.label),
    };
  }

  private async loadHostedCommunity() {
    let feed: HostedPost[];
    try {
      feed=await this.api.hosted<HostedPost[]>('POST','/rest/v1/rpc/secondmain_community_feed',{});
    } catch (error) {
      // Le catalogue reste accessible pendant le déploiement de la migration.
      if (error instanceof HostedFailure && error.code==='PGRST202') return {feed:[],favorites:[]};
      throw error;
    }
    const rows=await this.api.hosted<{listing_id:number}[]>('GET','/rest/v1/favorites?select=listing_id');
    return {feed,favorites:rows.map(row=>row.listing_id)};
  }

  async seller(id: string) {
    if (hostedUrl) {
      const [row]=await this.api.hosted<ProfileRow[]>('POST','/rest/v1/rpc/secondmain_seller_profile',{seller_key:id});
      if (!row) throw new Error('Ce vendeur est inaccessible.');
      return {name:row.display_name,city:row.city,bio:row.bio,photo:''};
    }
    const row = await this.api.call<ProfileRow>('GET','/users/'+encodeURIComponent(id));
    return { name:row.display_name, city:row.city, bio:row.bio, photo:await this.api.photo(row.photo) };
  }

  async article(item: Article, previous?: Article) {
    if (hostedUrl) {
      const photoKeys: string[]=[];
      for (const source of item.photos) {
        const existing=previous?.photos.includes(source) && /secondmain-api-photo-([0-9a-f-]{36})$/i.exec(source);
        photoKeys.push(existing ? existing[1] : await this.api.uploadHostedPhoto(source));
      }
      await this.api.hosted('POST','/rest/v1/rpc/secondmain_save_listing',{
        listing_key:previous?.id ?? null, photo_keys:photoKeys,
        fields:{
          category:item.cat,title:item.name,description:item.desc,price:item.type==='Vente' ? item.price : null,
          city:item.city,condition:item.state,size:item.size ?? '',transaction:item.type==='Vente' ? 'sale' : 'swap',
          status:item.sold ? (item.type==='Vente' ? 'sold' : 'exchanged') : 'available',
        },
      });
      return;
    }
    const payload = {
      title:item.name, description:item.desc, price:item.price, city:item.city, condition:item.state, size:item.size ?? '',
      transactionType:item.type === 'Vente' ? 'sale' : 'swap', categoryId:CATS.indexOf(item.cat)+1,
      status:item.sold ? (item.type === 'Vente' ? 'sold' : 'exchanged') : 'available',
    };
    let id = previous?.id;
    if (previous) await this.api.call('PUT','/listings/'+id,payload);
    else id = (await this.api.call<{id:number}>('POST','/listings',payload)).id;
    try {
      for (const photo of item.photos.filter(image => !previous?.photos.includes(image))) {
        await this.api.call('POST','/listings/'+id+'/photos',undefined,photo);
      }
      for (const photo of previous?.photos ?? []) {
        const match = /secondmain-api-photo-([0-9a-f-]{36})$/i.exec(photo);
        if (match && !item.photos.includes(photo)) await this.api.call('DELETE','/listings/'+id+'/photos/'+match[1]);
      }
    } catch (error) {
      if (!previous) await this.api.call('DELETE','/listings/'+id).catch(() => {});
      throw error;
    }
  }

  removeArticle(id: number) {
    if (hostedUrl) return this.api.hosted('POST','/rest/v1/rpc/secondmain_hide_listing',{listing_key:id});
    return this.api.call('DELETE','/listings/'+id);
  }
  favorite(id: number, set: boolean) {
    if (hostedUrl) return this.hostedFlag('favorites','listing_id',id,set);
    return this.api.call(set ? 'PUT' : 'DELETE','/favorites/'+id);
  }
  async post(item: Post, existing: boolean) {
    if (hostedUrl) {
      const {user}=await this.api.getHostedSession();
      const topic=serverTopics[mobileTopics.indexOf(item.topic)];
      const fields={body:item.text, topic:topic && topic!=='diy' ? topic : 'general', advice_requested:!!item.advice};
      if (existing) return this.updateHostedPost(item.id,fields);
      if (item.photo) {
        const photo=await this.api.uploadHostedPhoto(item.photo);
        return this.api.hosted('POST','/rest/v1/rpc/secondmain_publish_post',{
          content:fields.body,theme:fields.topic,advice:fields.advice_requested,photo_key:photo,
        });
      }
      return this.api.hosted('POST','/rest/v1/posts',{...fields,author_id:user.id});
    }
    return this.api.call(existing ? 'PUT' : 'POST',existing ? '/posts/'+item.id : '/posts',
      { body:item.text,topic:serverTopics[mobileTopics.indexOf(item.topic)] || 'general',adviceRequested:item.advice ? 'true' : 'false' },
      !existing ? item.photo : undefined);
  }
  removePost(id: number) {
    if (hostedUrl) return this.updateHostedPost(id,{deleted_at:new Date().toISOString()});
    return this.api.call('DELETE','/posts/'+id);
  }
  reportPost(id: number, reason: string) {
    if (hostedUrl) return this.api.hosted('POST','/rest/v1/rpc/secondmain_report',{thread_id:null,post_key:id,explanation:reason});
    return this.api.call('POST','/posts/'+id+'/report',{reason});
  }
  postFlag(id: number, kind: 'reaction' | 'saved', set: boolean) {
    if (hostedUrl) return this.hostedFlag(kind==='reaction' ? 'reactions' : 'saved_posts','post_id',id,set);
    return this.api.call(set ? 'PUT' : 'DELETE','/posts/'+id+'/'+kind);
  }
  async comment(id: number, body: string) {
    if (hostedUrl) {
      const {user}=await this.api.getHostedSession();
      return this.api.hosted('POST','/rest/v1/comments',{body,post_id:id,author_id:user.id});
    }
    return this.api.call('POST','/posts/'+id+'/comments',{body});
  }

  private async updateHostedPost(id: number, fields: object) {
    const rows=await this.api.hosted<{id:number}[]>('PATCH','/rest/v1/posts?select=id&id=eq.'+id,fields);
    if (!rows?.length) throw new Error('Seul l’auteur peut modifier cette publication.');
  }

  private async hostedFlag(table: 'favorites' | 'reactions' | 'saved_posts', column: 'listing_id' | 'post_id', id: number, set: boolean) {
    const {user}=await this.api.getHostedSession();
    const route='/rest/v1/'+table;
    if (!set) return this.api.hosted('DELETE',route+'?user_id=eq.'+user.id+'&'+column+'=eq.'+id);
    try {
      return await this.api.hosted('POST',route,{user_id:user.id,[column]:id});
    } catch (error) {
      if (!(error instanceof HostedFailure) || error.code!=='23505') throw error;
    }
  }

  async profile(next: Profile, previous: Profile) {
    if (hostedUrl) {
      const photo=next.photo && next.photo!==previous.photo ? await this.api.uploadHostedPhoto(next.photo) : null;
      await this.api.hosted('POST','/rest/v1/rpc/secondmain_update_profile',{
        fields:{name:next.name,city:next.city,bio:next.bio},photo_key:photo,
      });
      return;
    }
    await this.api.call('PATCH','/users/me',{name:next.name,city:next.city,bio:next.bio});
    if (next.photo && next.photo !== previous.photo) await this.api.call('POST','/users/me/photo',undefined,next.photo);
  }
  garment(next: Garment, previous?: Garment) {
    if (hostedUrl) return this.saveHostedPersonal('garments',previous?.id,{
      name:next.name,kind:next.type,color:next.color,season:next.season || 'Toute saison',
    },next.photo!==previous?.photo ? next.photo : undefined);
    return this.api.call(previous ? 'PUT' : 'POST', previous ? '/garments/'+next.id : '/garments',
      {name:next.name,kind:next.type,color:next.color,season:next.season || 'Toute saison'}, next.photo !== previous?.photo ? next.photo : undefined);
  }
  outfit(next: Outfit, previous?: Outfit) {
    if (hostedUrl) return this.saveHostedPersonal('outfits',previous?.id,{
      name:next.name,garments:next.pieces.map(piece=>piece.id),
    });
    return this.api.call(previous ? 'PUT' : 'POST', previous ? '/outfits/'+next.id : '/outfits',
      {name:next.name,garments:next.pieces.map(piece=>piece.id)});
  }
  async room(next: Room, previous?: Room) {
    if (hostedUrl) return {id:await this.saveHostedPersonal('inspirations',previous?.id,{
      name:next.name,room:next.type,style:next.style,
    },next.photo!==previous?.photo ? next.photo : undefined)};
    return this.api.call<{id:number}>(previous ? 'PUT' : 'POST', previous ? '/inspirations/'+next.id : '/inspirations',
      {name:next.name,room:next.type,style:next.style},next.photo !== previous?.photo ? next.photo : undefined);
  }
  private async saveHostedPersonal(kind: 'garments' | 'outfits' | 'inspirations', id: number | undefined, fields: object, photo?: string) {
    const photoKey=photo ? await this.api.uploadHostedPhoto(photo) : null;
    return this.api.hosted<number>('POST','/rest/v1/rpc/secondmain_save_personal',{
      kind_key:kind,item_key:id ?? null,fields,photo_key:photoKey,
    });
  }
  remove(kind: 'garments' | 'outfits' | 'inspirations', id: number) {
    if (hostedUrl) return this.api.hosted('POST','/rest/v1/rpc/secondmain_hide_personal',{kind_key:kind,item_key:id});
    return this.api.call('DELETE','/'+kind+'/'+id);
  }
  idea(label: string, save: boolean) {
    if (hostedUrl) return this.api.hosted('POST','/rest/v1/rpc/secondmain_save_decor',{idea:label,saved:save});
    return this.api.call(save ? 'PUT' : 'DELETE','/design-ideas',{label});
  }
}
