import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { NavigationState } from '../../navigation.state';
import { MarketState } from './marketplace.state';
import { icon } from '../../shared/ui-helpers';
import { ArticleSummaryComponent } from '../../shared/article-summary.component';

@Component({
  selector: 'sm-listing-form',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, ArticleSummaryComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './listing-form.component.html',
})
export class ListingFormComponent {
  readonly navigation = inject(NavigationState);
  readonly market = inject(MarketState);
  readonly icon = icon;
}
