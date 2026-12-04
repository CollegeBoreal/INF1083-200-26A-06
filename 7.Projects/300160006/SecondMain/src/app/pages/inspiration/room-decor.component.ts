import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { MarketState } from '../../pages/marketplace/marketplace.state';
import { InspirationState } from './inspiration.state';
import { photo } from '../../models/models';

@Component({
  selector: 'sm-room-decor',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './room-decor.component.html',
})
export class RoomDecorComponent {
  readonly market = inject(MarketState);
  readonly inspiration = inject(InspirationState);
  readonly photo = photo;
}
