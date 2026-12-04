import { Component, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { ProfileState } from './profile.state';

@Component({
  selector: 'sm-profile-form',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './profile-form.component.html',
})
export class ProfileFormComponent {
  readonly profile = inject(ProfileState);
}
