import { Component, inject, input, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { CommunityState } from '../pages/community/community.state';
import { ProfileState } from '../pages/profile/profile.state';
import { Post } from '../models/models';
import { icon, share } from './ui-helpers';

@Component({
  selector: 'sm-post-feed',
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './post-feed.component.html',
})
export class PostFeedComponent {
  readonly community = inject(CommunityState);
  readonly profile = inject(ProfileState);
  readonly icon = icon;
  readonly share = share;
  readonly items = input.required<Post[]>();
}
