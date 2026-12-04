import { Component, DestroyRef, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { Application, Page } from '@nativescript/core';
import { SecondMainComponent } from '../second-main.component';
import { AuthService } from './auth.service';
import { AuthNavigation } from './auth-navigation';
import { LoginComponent } from './login.component';
import { RegisterComponent } from './register.component';
import { ForgotPasswordComponent } from './forgot-password.component';

@Component({
  imports: [NativeScriptCommonModule, SecondMainComponent, LoginComponent, RegisterComponent, ForgotPasswordComponent],
  providers: [AuthNavigation],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './session.component.html',
})
export class SessionComponent {
  readonly auth = inject(AuthService);
  readonly navigation = inject(AuthNavigation);

  constructor() {
    inject(Page).actionBarHidden = true;
    const androidApp = Application.android;
    const back = (event: { cancel: boolean }) => {
      if (!this.auth.account() && this.navigation.screen() !== 'login') {
        event.cancel = true;
        if (!this.auth.busy()) this.navigation.set('login');
      }
    };
    androidApp?.on('activityBackPressed', back);
    inject(DestroyRef).onDestroy(() => androidApp?.off('activityBackPressed', back));
  }
}
