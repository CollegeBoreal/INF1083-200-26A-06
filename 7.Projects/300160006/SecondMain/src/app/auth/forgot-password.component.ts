import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { AuthService } from './auth.service';
import { emailError, normalizeEmail } from './auth-validation';
import { PasswordFieldComponent } from './password-field.component';
import { AuthNavigation } from './auth-navigation';
@Component({
  selector: 'sm-forgot-password',
  imports: [NativeScriptCommonModule, NativeScriptFormsModule, PasswordFieldComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './forgot-password.component.html',
})
export class ForgotPasswordComponent {
  readonly auth = inject(AuthService);
  readonly navigation = inject(AuthNavigation);
  readonly error = signal('');
  readonly notice = signal('');
  email = '';
  code = '';
  password = '';

  async submit() {
    if (this.auth.busy()) return;
    this.notice.set('');
    const error = emailError(this.email);
    this.error.set(error);
    if (error) return;
    try {
      this.notice.set((await this.auth.recoverPassword(normalizeEmail(this.email))).message);
    } catch (error) {
      this.error.set(error.message || 'Récupération indisponible.');
    }
  }

  async reset() {
    this.error.set('');
    try {
      await this.auth.resetPassword(this.code.trim(),this.password);
      this.password = '';
      this.code = '';
      this.notice.set('Mot de passe réinitialisé. Vous pouvez revenir à la connexion.');
    } catch (error) { this.error.set(error.message); }
  }
}
