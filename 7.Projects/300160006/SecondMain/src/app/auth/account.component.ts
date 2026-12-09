import { Component, inject, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { AuthService } from './auth.service';
import { AuthNavigation } from './auth-navigation';
import { LEGACY_ACCOUNT_ID } from './auth-backend';
import { ProfileState } from '../pages/profile/profile.state';
import { PasswordFieldComponent } from './password-field.component';
import { Dialogs } from '@nativescript/core';

@Component({
  selector: 'sm-account',
  imports: [NativeScriptCommonModule, PasswordFieldComponent],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './account.component.html',
})
export class AccountComponent {
  readonly auth = inject(AuthService);
  readonly profile = inject(ProfileState);
  private readonly authNavigation = inject(AuthNavigation);
  readonly legacyId = LEGACY_ACCOUNT_ID;
  readonly error = signal('');
  readonly notice = signal('');
  readonly action = signal<'password' | 'delete' | undefined>(undefined);
  currentPassword = '';
  password = '';

  edit(action: 'password' | 'delete') {
    this.currentPassword = '';
    this.password = '';
    this.error.set('');
    this.notice.set('');
    this.action.set(action);
  }

  async save() {
    this.error.set('');
    try {
      if (this.action() === 'password') {
        await this.auth.changePassword(this.currentPassword,this.password);
        this.notice.set('Mot de passe modifié.');
      } else {
        const confirmed = await Dialogs.confirm({
          title:'Supprimer le compte ?', message:'Ce compte et les données associées sur le serveur seront supprimés.',
          okButtonText:'Supprimer le compte', cancelButtonText:'Annuler',
        });
        if (!confirmed) return;
        this.authNavigation.set('login');
        await this.auth.removeAccount(this.currentPassword);
      }
      this.currentPassword = '';
      this.password = '';
      this.action.set(undefined);
    } catch (error) { this.error.set(error.message); }
  }

  async signOut() {
    if (this.auth.busy()) return;
    this.error.set('');
    this.authNavigation.set('login');
    try {
      await this.auth.signOut();
    } catch {
      this.error.set('La déconnexion a échoué. Réessaie.');
    }
  }
}
