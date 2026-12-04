import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { CommunityState } from './community.state';

@Component({
  selector: 'sm-post-form',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './post-form.component.html',
})
export class PostFormComponent {
  readonly community = inject(CommunityState);
}
