import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { AuthService } from './auth.service';
import { AuthFailure } from './auth-backend';
import { PasswordFieldComponent } from './password-field.component';
import { normalizeEmail, registrationError } from './auth-validation';
@Component({
  selector: 'sm-register',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, PasswordFieldComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  readonly auth = inject(AuthService);
  readonly error = signal('');
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  confirmation = '';

  async submit() {
    if (this.auth.busy()) return;
    const error = registrationError(this.firstName, this.lastName, this.email, this.password, this.confirmation, !this.auth.serverMode);
    this.error.set(error);
    if (error) return;
    try {
      await this.auth.register({
        firstName: this.firstName.trim(), lastName: this.lastName.trim(),
        email: normalizeEmail(this.email), password: this.password,
      });
      this.password = '';
      this.confirmation = '';
    } catch (error) {
      this.error.set(error instanceof AuthFailure ? error.message : 'Inscription impossible pour le moment.');
    }
  }
}
