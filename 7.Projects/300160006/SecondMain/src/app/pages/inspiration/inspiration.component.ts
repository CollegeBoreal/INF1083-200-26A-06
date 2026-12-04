import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { NavigationState } from '../../navigation.state';
import { InspirationState } from './inspiration.state';
import { photo } from '../../models/models';

@Component({
  selector: 'sm-inspiration',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './inspiration.component.html',
})
export class InspirationComponent {
  readonly navigation = inject(NavigationState);
  readonly inspiration = inject(InspirationState);
  readonly photo = photo;
}
