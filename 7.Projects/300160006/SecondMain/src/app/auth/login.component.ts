import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { AuthService } from './auth.service';
import { AuthNavigation } from './auth-navigation';
import { AuthFailure } from './auth-backend';
import { PasswordFieldComponent } from './password-field.component';
import { emailError, normalizeEmail } from './auth-validation';
@Component({
  selector: 'sm-login',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, PasswordFieldComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  readonly auth = inject(AuthService);
  readonly navigation = inject(AuthNavigation);
  readonly error = signal('');
  email = '';
  password = '';

  async useDemo(email: string) {
    this.error.set('');
    try { await this.auth.openSample(email); }
    catch (error) { this.error.set(error.message); }
  }

  async submit() {
    if (this.auth.busy()) return;
    const error = emailError(this.email) || (!this.password || this.password.length > 128 ? 'Saisis ton mot de passe.' : '');
    this.error.set(error);
    if (error) return;
    try {
      await this.auth.signIn({ email: normalizeEmail(this.email), password: this.password });
      this.password = '';
    } catch (error) {
      this.error.set(error instanceof AuthFailure ? error.message : 'Connexion impossible pour le moment.');
    }
  }
}
