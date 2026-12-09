import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { MarketState } from './marketplace.state';
import { ArticleCardsComponent } from '../../shared/article-cards.component';

@Component({
  selector: 'sm-favorites',
  imports: [NativeScriptCommonModule, ArticleCardsComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './favorites.component.html',
})
export class FavoritesComponent {
  readonly market = inject(MarketState);
}
