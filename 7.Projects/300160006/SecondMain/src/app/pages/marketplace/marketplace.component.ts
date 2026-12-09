import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { MarketState } from './marketplace.state';
import { ArticleCardsComponent } from '../../shared/article-cards.component';

@Component({
  selector: 'sm-marketplace',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, ArticleCardsComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './marketplace.component.html',
})
export class MarketplaceComponent {
  readonly market = inject(MarketState);
}
