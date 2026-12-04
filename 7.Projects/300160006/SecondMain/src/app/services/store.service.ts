import { computed, inject, Injectable, signal } from '@angular/core';
import { ApplicationSettings, File, Folder, path } from '@nativescript/core';
import { Article, Garment, Outfit, Post, Profile, Room, photo } from '../models/models';
import { ARTICLES, POSTS, PROFILE, WARDROBE } from './seed';
import { AuthService } from '../auth/auth.service';
import { LEGACY_ACCOUNT_ID } from '../auth/auth-backend';
import { accountPhotosPath } from '../auth/account-storage';
import { SharedContentService } from './shared-content.service';
import { RemoteStore } from '../remote/remote-store.service';
import { info } from '../shared/ui-helpers';

interface LocalData {
  articles: Article[];
  favorites: number[];
  savedSharedPosts: number[];
  posts: Post[];
  wardrobe: Garment[];
  outfits: Outfit[];
  rooms: Room[];
  ideas: string[];
  profile: Profile;
}
const KEY = 'secondmain.local.v1';
const LAST_ID_KEY = 'secondmain.local.last-id.v1';
const defaults: LocalData = {
  articles: ARTICLES, favorites: [], savedSharedPosts: [], posts: POSTS, wardrobe: WARDROBE,
  outfits: [], rooms: [], ideas: [], profile: PROFILE,
};
const PRIVATE_JPEG = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.jpg$/i;

function photoReferences(data: LocalData): Set<string> {
  return new Set([
    data.profile.photo,
    ...data.articles.flatMap(article => article.photos),
    ...data.posts.flatMap(post => [post.photo, post.avatar]),
    ...data.wardrobe.map(garment => garment.photo),
    ...data.outfits.flatMap(outfit => outfit.pieces.map(piece => piece.photo)),
    ...data.rooms.map(room => room.photo),
  ].filter(Boolean));
}

function updateDemoPhotos(data: LocalData): LocalData {
  const oldWardrobe = [photo('sweater'), photo('pants'), photo('boots'), ''];
  const updatePiece = (piece: Garment) => {
    const sample = WARDROBE.find(item => item.id === piece.id && item.name === piece.name);
    return sample && piece.photo === oldWardrobe[sample.id - 1] ? { ...piece, photo: sample.photo } : piece;
  };
  return {
    ...data,
    articles: data.articles.map(article =>
      !article.own && !article.photos.length && (article.id === 5 || article.id === 6)
        ? { ...article, photos: ARTICLES.find(sample => sample.id === article.id).photos }
        : article),
    wardrobe: data.wardrobe.map(updatePiece),
    outfits: data.outfits.map(outfit => ({ ...outfit, pieces: outfit.pieces.map(updatePiece) })),
  };
}

@Injectable()
export class StoreService {
  // Le cadre recrée ce service à chaque connexion. Une opération tardive reste dans son espace initial.
  private readonly auth = inject(AuthService);
  private readonly account = this.auth.account();
  private readonly shared = inject(SharedContentService);
  private readonly remote = inject(RemoteStore);
  readonly remoteMode = this.auth.serverMode;
  readonly loading = signal(false);
  readonly remoteError = signal('');
  private get isLegacy() { return this.account.id === LEGACY_ACCOUNT_ID; }
  private get key() { return this.isLegacy ? KEY : 'secondmain.account.v1.' + this.account.id; }
  private readonly accountDefaults: LocalData = this.isLegacy ? defaults : {
    ...defaults,
    profile: { ...PROFILE, name: this.account.firstName + ' ' + this.account.lastName, city: '' },
  };
  private readonly data = signal(this.load());
  readonly state = computed<LocalData>(() => {
    const personal = this.data();
    if (this.remoteMode) return personal;
    const shared = this.shared.state();
    return {
      ...personal,
      articles: [...shared.articles.map(({ ownerId, ...article }) => ({
        ...article, own: ownerId === this.account.id,
      })), ...personal.articles],
      posts: [...shared.posts.map(({ ownerId, reactions, replies, ...post }) => ({
        ...post, own: ownerId === this.account.id,
        likes: reactions.length, liked: reactions.includes(this.account.id),
        comments: replies.map(reply => reply.label), saved: personal.savedSharedPosts.includes(post.id),
      })), ...personal.posts],
    };
  });

  id() {
    if (this.remoteMode) return Date.now();
    const id = Math.max(Date.now(), ApplicationSettings.getNumber(LAST_ID_KEY, 0) + 1);
    ApplicationSettings.setNumber(LAST_ID_KEY, id);
    return id;
  }

  private load(): LocalData {
    if (this.remoteMode) return { articles:[], favorites:[], savedSharedPosts:[], posts:[], wardrobe:[], outfits:[], rooms:[], ideas:[],
      profile:{ name:this.account.firstName + ' ' + this.account.lastName, city:'', bio:'', photo:'' } };
    try {
      const saved = ApplicationSettings.getString(this.key);
      if (saved) return updateDemoPhotos({ ...this.accountDefaults, ...JSON.parse(saved) });
      return this.isLegacy ? this.loadReferenceData() : this.accountDefaults;
    } catch {
      return this.accountDefaults;
    }
  }

  private loadReferenceData(): LocalData {
    const read = <T>(key: string, fallback: T): T => {
      try {
        const stored = ApplicationSettings.getString(key);
        return stored ? JSON.parse(stored) : fallback;
      } catch {
        return fallback;
      }
    };
    const articles = read<(Omit<Article, 'photos'> & { img?: string })[]>('articles', ARTICLES)
      .map(article => {
        const seed = ARTICLES.find(item => item.id === article.id);
        return { ...seed, ...article, photos: article.img ? [article.img] : seed?.photos ?? [], own: !seed };
      });
    const preserved = new Set(articles.map(article => article.id));
    const posts = read<Omit<Post, 'topic'>[]>('posts', POSTS).map(post => {
      const seed = POSTS.find(item => item.id === post.id);
      return { topic: 'Conseils', ...seed, ...post, own: !seed };
    });
    const wardrobe = read<Omit<Garment, 'photo'>[]>('ward', WARDROBE).map(garment => ({
      ...garment, photo: WARDROBE.find(item => item.id === garment.id)?.photo ?? '',
    }));
    const outfits = read<string[]>('outfits', []).map((name, index) => ({
      id: -index - 1, name, pieces: name.split(' + ').flatMap(piece => wardrobe.filter(garment => garment.name === piece)),
    }));
    return {
      ...defaults, articles, posts, wardrobe, outfits,
      favorites: read<number[]>('favs', []).filter(id => preserved.has(id)),
    };
  }

  save(update: Partial<LocalData>) {
    const current = this.data();
    const next = { ...current, ...update };
    ApplicationSettings.setString(this.key, JSON.stringify(next));
    this.data.set(next);
    this.releasePhotos(photoReferences(current));
  }

  async refreshRemote() {
    if (!this.remoteMode || this.loading()) return;
    this.loading.set(true);
    this.remoteError.set('');
    try {
      const data = await this.remote.load(this.account.id);
      if (this.auth.account()?.id === this.account.id) this.data.set(data);
    } catch (error) {
      this.remoteError.set(error.message || 'Impossible d’actualiser les données.');
    } finally {
      this.loading.set(false);
    }
  }

  private async remoteChange(action: () => Promise<unknown>) {
    if (this.loading()) return false;
    this.loading.set(true);
    try {
      await action();
    } catch (error) {
      info('TerangaEco', error.message || 'Enregistrement impossible.');
      return false;
    } finally {
      this.loading.set(false);
    }
    await this.refreshRemote();
    return true;
  }

  async savePersonal(update: Partial<LocalData>) {
    if (!this.remoteMode) {
      this.save(update);
      return true;
    }
    const current = this.data();
    return this.remoteChange(async () => {
      if (update.profile) await this.remote.profile(update.profile,current.profile);
      if (update.wardrobe) {
        for (const item of update.wardrobe) {
          const previous = current.wardrobe.find(value => value.id === item.id);
          if (item !== previous) await this.remote.garment(item,previous);
        }
        for (const item of current.wardrobe.filter(value => !update.wardrobe.some(i => i.id === value.id))) await this.remote.remove('garments',item.id);
      }
      if (update.outfits) {
        for (const item of update.outfits) {
          const previous = current.outfits.find(value => value.id === item.id);
          if (item !== previous) await this.remote.outfit(item,previous);
        }
        for (const item of current.outfits.filter(value => !update.outfits.some(i => i.id === value.id))) await this.remote.remove('outfits',item.id);
      }
      if (update.rooms) {
        for (const item of update.rooms) {
          const previous = current.rooms.find(value => value.id === item.id);
          if (item !== previous) await this.remote.room(item,previous);
        }
      }
      if (update.ideas) {
        for (const label of update.ideas.filter(item => !current.ideas.includes(item))) await this.remote.idea(label,true);
        for (const label of current.ideas.filter(item => !update.ideas.includes(item))) await this.remote.idea(label,false);
      }
    });
  }

  canContact(article: Article) {
    return !article.own && (this.remoteMode ? !!article.sellerId : this.shared.state().articles.some(item => item.id === article.id));
  }

  async seller(article: Article) {
    if (this.remoteMode && article.sellerId) return this.remote.seller(article.sellerId);
    const listing = this.shared.state().articles.find(item => item.id === article.id);
    if (!listing) return undefined;
    const key = listing.ownerId === LEGACY_ACCOUNT_ID ? KEY : 'secondmain.account.v1.' + listing.ownerId;
    const value = JSON.parse(ApplicationSettings.getString(key,'{}')).profile as Profile | undefined;
    return value ?? { name:listing.seller || 'Vendeur TerangaEco', city:listing.city, bio:'', photo:'' };
  }

  releasePhotos(candidates: Iterable<string>) {
    const used = photoReferences(this.state());
    const folder = accountPhotosPath(this.account.id);
    for (const candidate of candidates) {
      if (!candidate || used.has(candidate)) continue;
      const name = candidate.slice(folder.length + 1);
      if (!PRIVATE_JPEG.test(name) || candidate !== path.join(folder, name)) continue;
      if (File.exists(candidate)) {
        File.fromPath(candidate).removeSync(error => console.warn('Nettoyage photo : ' + error.message));
      }
    }
  }

  async upsertArticle(article: Article) {
    if (this.remoteMode) return this.remoteChange(() => this.remote.article(article,this.data().articles.find(item => item.id === article.id)));
    const items = this.data().articles;
    const existing = items.find(item => item.id === article.id);
    // Les contenus historiques gardent leur visibilité initiale.
    if (existing) {
      if (existing.own) this.save({ articles: items.map(item => item.id === article.id ? article : item) });
      return !!existing.own;
    }
    const replaced = this.shared.upsertArticle(article, this.account.id, this.data().profile.name);
    if (replaced) this.releasePhotos(replaced);
    return !!replaced;
  }

  async removeArticle(id: number) {
    if (!this.state().articles.some(article => article.id === id && article.own)) return false;
    if (this.remoteMode) return this.remoteChange(() => this.remote.removeArticle(id));
    const removed = this.shared.removeArticle(id, this.account.id);
    this.save({
      articles: this.data().articles.filter(item => item.id !== id),
      favorites: this.data().favorites.filter(item => item !== id),
    });
    this.releasePhotos(removed);
    return true;
  }

  toggleFavorite(id: number) {
    const current = this.data().favorites;
    if (this.remoteMode) return this.remoteChange(() => this.remote.favorite(id,!current.includes(id)));
    this.save({ favorites: current.includes(id) ? current.filter(item => item !== id) : [...current, id] });
  }

  async publishPost(post: Post) {
    if (this.remoteMode) return this.remoteChange(() => this.remote.post(post,false));
    this.shared.publishPost(post, this.account.id);
    return true;
  }

  async editPost(post: Post) {
    if (!this.state().posts.some(item => item.id === post.id && item.own)) return false;
    if (this.remoteMode) return this.remoteChange(() => this.remote.post(post,true));
    if (this.shared.state().posts.some(item => item.id === post.id)) this.shared.editPost(post,this.account.id);
    else this.updateLocalPost(post.id,{ text:post.text, topic:post.topic, advice:post.advice });
    return true;
  }

  async removePost(id: number) {
    if (!this.state().posts.some(item => item.id === id && item.own)) return false;
    if (this.remoteMode) return this.remoteChange(() => this.remote.removePost(id));
    const photo = this.shared.removePost(id,this.account.id);
    this.save({ posts:this.data().posts.filter(item => item.id !== id), savedSharedPosts:this.data().savedSharedPosts.filter(item => item !== id) });
    if (photo) this.releasePhotos([photo]);
    return true;
  }

  async reportPost(id: number, reason: string) {
    if (this.remoteMode) return this.remoteChange(() => this.remote.reportPost(id,reason));
    return this.shared.reportPost(id,this.account.id,reason);
  }

  reactToPost(id: number) {
    if (this.remoteMode) return this.remoteChange(() => this.remote.postFlag(id,'reaction',!this.data().posts.find(post => post.id === id)?.liked));
    if (this.shared.state().posts.some(post => post.id === id)) {
      this.shared.react(id, this.account.id);
      return;
    }
    const post = this.data().posts.find(item => item.id === id);
    if (post) this.updateLocalPost(id, { liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) });
  }

  bookmarkPost(id: number) {
    if (this.remoteMode) return this.remoteChange(() => this.remote.postFlag(id,'saved',!this.data().posts.find(post => post.id === id)?.saved));
    if (this.shared.state().posts.some(post => post.id === id)) {
      const saved = this.data().savedSharedPosts;
      this.save({ savedSharedPosts: saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id] });
      return;
    }
    const post = this.data().posts.find(item => item.id === id);
    if (post) this.updateLocalPost(id, { saved: !post.saved });
  }

  commentOnPost(id: number, text: string) {
    if (this.remoteMode) return this.remoteChange(() => this.remote.comment(id,text));
    const label = this.data().profile.name + ' · ' + text;
    if (this.shared.state().posts.some(post => post.id === id)) {
      this.shared.comment(id, this.account.id, label);
      return;
    }
    const post = this.data().posts.find(item => item.id === id);
    if (post) this.updateLocalPost(id, { comments: [...post.comments, label] });
  }

  private updateLocalPost(id: number, change: Partial<Post>) {
    this.save({ posts: this.data().posts.map(post => post.id === id ? { ...post, ...change } : post) });
  }

  reset() {
    if (this.remoteMode) return;
    this.shared.resetAccount(this.account.id);
    this.save(this.accountDefaults);
    const folder = accountPhotosPath(this.account.id);
    if (Folder.exists(folder)) this.releasePhotos(Folder.fromPath(folder).getEntitiesSync().map(item => item.path));
  }
}
