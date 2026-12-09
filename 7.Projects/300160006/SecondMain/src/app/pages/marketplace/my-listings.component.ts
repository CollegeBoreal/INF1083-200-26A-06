import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { MarketState } from './marketplace.state';
import { ArticleCardsComponent } from '../../shared/article-cards.component';

@Component({
  selector: 'sm-my-listings',
  imports: [NativeScriptCommonModule, ArticleCardsComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './my-listings.component.html',
})
export class MyListingsComponent {
  readonly market = inject(MarketState);
}
