import { Component, input, model, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptFormsModule } from '@nativescript/angular';

@Component({
  selector: 'sm-password-field',
  imports: [NativeScriptFormsModule],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './password-field.component.html',
})
export class PasswordFieldComponent {
  readonly label = input('Mot de passe');
  readonly value = model('');
  readonly visible = signal(false);
}
