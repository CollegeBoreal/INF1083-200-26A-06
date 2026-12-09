import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { NavigationState } from '../../navigation.state';
import { MarketState } from '../../pages/marketplace/marketplace.state';
import { CommunityState } from '../../pages/community/community.state';
import { ProfileState } from './profile.state';
import { icon } from '../../shared/ui-helpers';

@Component({
  selector: 'sm-profile',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './profile.component.html',
})
export class ProfileComponent {
  readonly navigation = inject(NavigationState);
  readonly market = inject(MarketState);
  readonly community = inject(CommunityState);
  readonly profile = inject(ProfileState);
  readonly icon = icon;
}
