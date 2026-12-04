import { computed, inject, Injectable, signal } from '@angular/core';
import { Dialogs } from '@nativescript/core';
import { Post, TOPICS } from '../../models/models';
import { NavigationState } from '../../navigation.state';
import { StoreService } from '../../services/store.service';
import { PhotosService } from '../../services/photos.service';
import { choose, info, prompt } from '../../shared/ui-helpers';

@Injectable()
export class CommunityState {
  private readonly store = inject(StoreService);
  private readonly photos = inject(PhotosService);
  private readonly navigation = inject(NavigationState);
  readonly data = this.store.state;
  // Le résultat asynchrone des dialogues doit rafraîchir les formulaires.
  private readonly draftVersion = signal(0);
  private refreshDraft() { this.draftVersion.update(version => version + 1); }

  readonly topics = TOPICS;

  readonly topicsIcons = ['shirt', 'home', 'lamp', 'spark'];

  readonly topic = signal('');

  readonly savedPosts = computed(() => this.data().posts.filter(p => p.saved));

  readonly ownPosts = computed(() => this.data().posts.filter(p => p.own));

  readonly posts = computed(() => this.data().posts.filter(p => !this.topic() || p.topic === this.topic()));

  readonly openComments = signal<number | undefined>(undefined);

  private draftPostValue = { text: '', topic: TOPICS[0], photo: '', advice: false };
  editId?: number;
  get draftPost() { this.draftVersion(); return this.draftPostValue; }
  set draftPost(value: typeof this.draftPostValue) { this.draftPostValue = value; this.refreshDraft(); }

  newPost(adviceTopic = '', text = '') {
    this.editId = undefined;
    this.draftPost = { text, topic: adviceTopic || this.topic() || TOPICS[0], photo: '', advice: !!adviceTopic };
    this.navigation.open('Publication');
  }

  toggleAdvice() {
    this.draftPost.advice = !this.draftPost.advice;
    this.refreshDraft();
  }

  async postOptions(post: Post) {
    const action = await choose('Publication', post.own ? ['Modifier','Supprimer'] : ['Signaler']);
    if (action === 'Modifier') {
      this.editId = post.id;
      this.draftPost = { text:post.text, topic:post.topic, photo:post.photo || '', advice:!!post.advice };
      this.navigation.open('Publication');
    } else if (action === 'Supprimer' && await Dialogs.confirm({
      title:'Supprimer la publication ?', okButtonText:'Supprimer', cancelButtonText:'Annuler',
    })) {
      await this.store.removePost(post.id);
    } else if (action === 'Signaler') {
      const reason = await prompt('Motif du signalement');
      if (!reason) return;
      if (reason.length > 500) { info('Signalement','Le motif doit contenir au maximum 500 caractères.'); return; }
      if (await this.store.reportPost(post.id,reason)) info('Signalement','Le signalement a été enregistré.');
      else if (!this.store.remoteMode) info('Signalement','Cette publication est un exemple.');
    }
  }

  async postPhoto() {
    const draft = this.draftPost;
    const image = await this.photos.pick();
    if (image) {
      if (draft === this.draftPost && this.navigation.screen() === 'Publication') {
        this.removePostPhoto();
        draft.photo = image;
      } else this.store.releasePhotos([image]);
    }
    this.refreshDraft();
  }

  removePostPhoto() {
    const previous = this.draftPost.photo;
    this.draftPost.photo = '';
    this.store.releasePhotos([previous]);
  }

  async postTopic() {
    const topic = await choose('Thème', [...TOPICS,'Objets']);
    if (topic) this.draftPost.topic = topic;
    this.refreshDraft();
  }

  async publishPost() {
    const text = this.draftPost.text.trim();
    if (!text && !this.draftPost.photo) {
      void Dialogs.alert('Ajoutez un texte ou une photo.');
      return;
    }
    const draft = this.draftPost;
    const post: Post = { ...draft, text, id: this.editId ?? this.store.id(), author: this.data().profile.name, own: true, likes: 0, comments: [] };
    const saved = this.editId === undefined ? await this.store.publishPost(post) : await this.store.editPost(post);
    if (saved && draft === this.draftPost && this.navigation.screen() === 'Publication') this.navigation.back();
  }

  like(post: Post) {
    this.store.reactToPost(post.id);
  }

  bookmark(post: Post) {
    this.store.bookmarkPost(post.id);
  }

  async comment(post: Post) {
    const text = await prompt('Votre commentaire');
    const current = this.data().posts.find(p => p.id === post.id);
    if (text && current) {
      this.store.commentOnPost(post.id, text);
      this.openComments.set(post.id);
    }
  }

  postAuthor(post: Post) { return post.own ? this.data().profile.name : post.author; }

  postDate(post: Post) {
    if (!post.createdAt && post.id <= 1000) return 'Publication de démonstration';
    const date = new Date(post.createdAt || post.id);
    if (!Number.isFinite(date.getTime())) return 'Date indisponible';
    // Format stable même lorsque le moteur Android ignore la langue demandée.
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
  }

  constructor() {
    this.navigation.onExit("Publication", () => this.removePostPhoto());
  }
}
