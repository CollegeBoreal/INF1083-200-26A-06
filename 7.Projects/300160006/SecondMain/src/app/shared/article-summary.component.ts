import { Component, inject, input, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { MarketState } from '../pages/marketplace/marketplace.state';
import { Article } from '../models/models';

@Component({
  selector: 'sm-article-summary',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './article-summary.component.html',
})
export class ArticleSummaryComponent {
  readonly market = inject(MarketState);
  readonly article = input.required<Omit<Article, 'id'>>();
  readonly photoIndex = input.required<number>();
}
