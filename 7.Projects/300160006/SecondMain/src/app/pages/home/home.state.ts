import { computed, inject, Injectable } from '@angular/core';
import { StoreService } from '../../services/store.service';
import { compareRecency } from '../marketplace/marketplace.state';

const SAMPLE_ORDER = [1, 3, 7, 2, 8, 4, 5, 6];

@Injectable()
export class HomeState {
  private readonly data = inject(StoreService).state;
  readonly latest = computed(() => this.data().articles
    .filter(article => !article.sold)
    .sort((a, b) => compareRecency(a, b, SAMPLE_ORDER))
    .slice(0, 4));
  readonly recommended = computed(() => this.data().articles
    .filter(article => !article.sold && article.photos.length && !this.latest().includes(article))
    .slice(0, 4));

  // L’accueil retrouve sa saisie et ses catégories en revenant d’un autre onglet.
  showAllCategories = false;
  homeQuery = '';
}
