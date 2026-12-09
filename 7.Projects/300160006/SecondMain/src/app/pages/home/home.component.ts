import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { MarketState } from '../../pages/marketplace/marketplace.state';
import { photo } from '../../models/models';
import { icon } from '../../shared/ui-helpers';
import { ArticleCardsComponent } from '../../shared/article-cards.component';
import { HomeState } from './home.state';

@Component({
  selector: 'sm-home',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, ArticleCardsComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  readonly market = inject(MarketState);
  readonly home = inject(HomeState);
  readonly icon = icon;
  readonly photo = photo;
}
