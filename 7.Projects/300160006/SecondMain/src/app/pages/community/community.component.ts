import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { CommunityState } from './community.state';
import { icon } from '../../shared/ui-helpers';
import { PostFeedComponent } from '../../shared/post-feed.component';

@Component({
  selector: 'sm-community',
  imports: [NativeScriptCommonModule, PostFeedComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './community.component.html',
})
export class CommunityComponent {
  readonly community = inject(CommunityState);
  readonly icon = icon;
}
