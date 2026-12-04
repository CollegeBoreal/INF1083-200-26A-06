import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { CommunityState } from './community.state';
import { PostFeedComponent } from '../../shared/post-feed.component';

@Component({
  selector: 'sm-my-posts',
  imports: [NativeScriptCommonModule, PostFeedComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './my-posts.component.html',
})
export class MyPostsComponent {
  readonly community = inject(CommunityState);
}
