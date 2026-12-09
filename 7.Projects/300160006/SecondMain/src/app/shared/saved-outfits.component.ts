import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { InspirationState } from '../pages/inspiration/inspiration.state';

@Component({
  selector: 'sm-saved-outfits',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './saved-outfits.component.html',
})
export class SavedOutfitsComponent {
  readonly inspiration = inject(InspirationState);
}
