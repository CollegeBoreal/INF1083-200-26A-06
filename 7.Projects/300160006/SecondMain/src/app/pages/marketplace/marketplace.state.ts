import { computed, inject, Injectable, signal } from '@angular/core';
import { Dialogs } from '@nativescript/core';
import { Article, CATS, STATES, TRANSACTIONS } from '../../models/models';
import { NavigationState } from '../../navigation.state';
import { StoreService } from '../../services/store.service';
import { PhotosService } from '../../services/photos.service';
import { choose, normalize } from '../../shared/ui-helpers';

type MarketFilter = { query: string; cat: string; type: string; state: string; city: string; min: string; max: string; sort: string };
const EMPTY_FILTER: MarketFilter = { query: '', cat: '', type: '', state: '', city: '', min: '', max: '', sort: 'Plus récents' };
const SAMPLE_ORDER = [7, 2, 8, 4, 1, 3, 5, 6];
const dollars = (value: number) => value.toFixed(2).replace(/\.00$/, '').replace('.', ',') + ' $';
const blankArticle = (): Omit<Article, 'id'> => ({
  name: '', desc: '', cat: CATS[0], state: STATES[1], price: 0, type: 'Vente', city: '', photos: [], own: true,
});

@Injectable()
export class MarketState {
  private readonly store = inject(StoreService);
  private readonly photos = inject(PhotosService);
  private readonly navigation = inject(NavigationState);
  readonly data = this.store.state;
  // Le résultat asynchrone des dialogues doit rafraîchir les formulaires.
  private readonly draftVersion = signal(0);
  private refreshDraft() { this.draftVersion.update(version => version + 1); }

  readonly categories = CATS;

  readonly states = STATES;

  readonly transactions = TRANSACTIONS;

  readonly categoryIcons = ['shirt', 'shoe', 'bag', 'chair', 'lamp', 'cup', 'phone', 'box', 'book', 'ball', 'person', 'box'];

  readonly filter = signal<MarketFilter>(EMPTY_FILTER);

  readonly filterOpen = signal(false);

  readonly articleId = signal<number>(0);

  readonly currentArticle = computed(() => this.data().articles.find(a => a.id === this.articleId()));

  readonly own = computed(() => this.data().articles.filter(a => a.own));

  readonly favorites = computed(() => this.data().articles.filter(a => this.data().favorites.includes(a.id)));

  readonly market = computed(() => {
    const f = this.filter();
    const min = this.parsePrice(f.min);
    const max = this.parsePrice(f.max);
    const articles = this.data().articles.filter(a =>
      !a.sold && (!f.cat || a.cat === f.cat) && (!f.type || a.type === f.type) &&
      (!f.state || a.state === f.state) && normalize(a.city).includes(normalize(f.city)) &&
      normalize(a.name + ' ' + a.desc + ' ' + a.cat).includes(normalize(f.query)) &&
      ((!Number.isFinite(min) && !Number.isFinite(max)) ||
        (a.type === 'Vente' && (!Number.isFinite(min) || a.price >= min) && (!Number.isFinite(max) || a.price <= max))));
    return articles.sort((a, b) => {
      if (f.sort === 'Prix croissant') return (a.type === 'Échange' ? Infinity : a.price) - (b.type === 'Échange' ? Infinity : b.price) || b.id - a.id;
      if (f.sort === 'Prix décroissant') return (b.type === 'Échange' ? -Infinity : b.price) - (a.type === 'Échange' ? -Infinity : a.price) || b.id - a.id;
      return this.store.remoteMode ? b.id - a.id : compareRecency(a, b, SAMPLE_ORDER);
    });
  });

  private draftValue = blankArticle();
  get draft() { this.draftVersion(); return this.draftValue; }
  set draft(value: typeof this.draftValue) { this.draftValue = value; this.refreshDraft(); }

  draftId?: number;

  draftPrice = '';

  private readonly previewValue = signal(false);
  get preview() { return this.previewValue(); }
  set preview(value: boolean) { this.previewValue.set(value); }

  photoIndex = 0;

  price(article: Pick<Article, 'type' | 'price'>) { return article.type === 'Échange' ? 'Échange' : dollars(article.price); }

  favorite(id: number) { return this.data().favorites.includes(id); }

  toggleFavorite(id: number) { this.store.toggleFavorite(id); }

  openMarket(cat = '', query = '') {
    this.filter.set({ ...EMPTY_FILTER, cat, query });
    this.filterOpen.set(false);
    this.navigation.selectTab('Marché');
  }

  setFilter(key: keyof MarketFilter, value: string) {
    this.filter.update(filter => ({ ...filter, [key]: value }));
  }

  async chooseFilter(key: 'cat' | 'state' | 'sort', options: string[]) {
    const choice = await choose(key === 'sort' ? 'Trier par' : 'Filtrer', options);
    if (choice !== undefined) this.setFilter(key, choice === 'Tous' ? '' : choice);
  }

  resetFilters() { this.filter.set(EMPTY_FILTER); }

  detail(article: Article) {
    this.articleId.set(article.id);
    this.photoIndex = 0;
    this.navigation.open('Détail');
  }

  edit(article?: Article) {
    if (article && !this.isOwnedArticle(article.id)) return;
    this.draftId = article?.id;
    this.draft = article ? { ...article, photos: [...article.photos] } : { ...blankArticle(), city: this.data().profile.city };
    this.draftPrice = article?.price ? String(article.price) : '';
    this.preview = false;
    this.navigation.open('Annonce');
  }

  async listingPhoto() {
    const draft = this.draft;
    if (draft.photos.length >= 6) {
      void Dialogs.alert('Une annonce peut contenir jusqu’à six photos.');
      return;
    }
    const image = await this.photos.pick();
    if (image) {
      if (draft === this.draft && this.navigation.screen() === 'Annonce') draft.photos = [...draft.photos, image];
      else this.store.releasePhotos([image]);
    }
    this.refreshDraft();
  }

  removeDraftPhoto(image: string) {
    this.draft.photos = this.draft.photos.filter(item => item !== image);
    this.store.releasePhotos([image]);
  }

  async listingOption(key: 'cat' | 'state') {
    const value = await choose(key === 'cat' ? 'Catégorie' : 'État de l’article', key === 'cat' ? CATS : STATES);
    if (value) this.draft[key] = value;
    this.refreshDraft();
  }

  private parsePrice(value: string) {
    return /^\d+([.,]\d{1,2})?$/.test(value.trim()) ? Number(value.trim().replace(',', '.')) : NaN;
  }

  review() {
    const { name, desc, city, photos, type } = this.draft;
    const price = this.parsePrice(this.draftPrice);
    if (!name.trim() || !desc.trim() || !city.trim() || !photos.length) {
      void Dialogs.alert('Ajoutez au moins une photo et renseignez le nom, la description et la localisation.');
    } else if (type === 'Vente' && (!Number.isFinite(price) || price <= 0)) {
      void Dialogs.alert('Saisissez un prix positif en dollars canadiens, avec deux décimales au maximum.');
    } else {
      this.draft.price = type === 'Vente' ? price : 0;
      this.preview = true;
    }
  }

  async publish() {
    if (!this.preview || (this.draftId !== undefined && !this.isOwnedArticle(this.draftId))) return;
    const draft = this.draft;
    const saved = await this.store.upsertArticle({
      ...this.draft, id: this.draftId ?? this.store.id(),
      name: this.draft.name.trim(), city: this.draft.city.trim(), desc: this.draft.desc.trim(), size: this.draft.size?.trim(),
    });
    if (!saved || draft !== this.draft || this.navigation.screen() !== 'Annonce') return;
    this.preview = false;
    this.navigation.back();
    if (this.navigation.screen() === 'Marché') this.resetFilters();
  }

  async markSold(article: Article) {
    if (!this.isOwnedArticle(article.id)) return;
    await this.store.upsertArticle({ ...article, sold: !article.sold });
  }

  async deleteArticle(article: Article) {
    if (!this.isOwnedArticle(article.id)) return;
    if (await Dialogs.confirm({ title: 'Supprimer l’annonce ?', message: article.name, okButtonText: 'Supprimer', cancelButtonText: 'Annuler' }) &&
        this.isOwnedArticle(article.id)) {
      if (await this.store.removeArticle(article.id)) this.navigation.back();
    }
  }

  private isOwnedArticle(id: number) {
    return this.data().articles.some(article => article.id === id && article.own);
  }

  constructor() {
    this.navigation.onExit("Annonce", () => this.store.releasePhotos(this.draft.photos));
    this.navigation.beforeBack("Annonce", () => {
      if (!this.preview) return false;
      this.preview = false;
      return true;
    });
  }
}

// Les annonces personnelles sont datées. Les exemples gardent un ordre défini.
export function compareRecency(a: Article, b: Article, samples: number[]) {
  return a.id > 1000 || b.id > 1000 ? b.id - a.id : samples.indexOf(a.id) - samples.indexOf(b.id);
}
