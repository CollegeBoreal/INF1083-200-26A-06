import { Component, inject, input, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { MarketState } from '../pages/marketplace/marketplace.state';
import { Article } from '../models/models';
import { icon } from './ui-helpers';

@Component({
  selector: 'sm-article-cards',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './article-cards.component.html',
})
export class ArticleCardsComponent {
  readonly market = inject(MarketState);
  readonly icon = icon;
  readonly items = input.required<Article[]>();
}
