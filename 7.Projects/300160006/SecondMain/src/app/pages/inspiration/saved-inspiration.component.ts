import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { NavigationState } from '../../navigation.state';
import { CommunityState } from '../../pages/community/community.state';
import { InspirationState } from './inspiration.state';
import { PostFeedComponent } from '../../shared/post-feed.component';
import { SavedOutfitsComponent } from '../../shared/saved-outfits.component';

@Component({
  selector: 'sm-saved-inspiration',
  imports: [NativeScriptCommonModule, PostFeedComponent, SavedOutfitsComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './saved-inspiration.component.html',
})
export class SavedInspirationComponent {
  readonly navigation = inject(NavigationState);
  readonly community = inject(CommunityState);
  readonly inspiration = inject(InspirationState);
}
