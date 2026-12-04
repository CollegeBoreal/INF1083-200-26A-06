import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { InspirationState } from './inspiration.state';
import { icon } from '../../shared/ui-helpers';
import { SavedOutfitsComponent } from '../../shared/saved-outfits.component';

@Component({
  selector: 'sm-wardrobe',
  imports: [NativeScriptCommonModule, SavedOutfitsComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './wardrobe.component.html',
})
export class WardrobeComponent {
  readonly inspiration = inject(InspirationState);
  readonly icon = icon;
}
