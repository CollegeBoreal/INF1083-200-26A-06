import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { FeedComponent } from './feed/feed.component';
import { ProfileComponent } from './profile/profile.component';
import { SettingsService } from './services/settings.service';
import { WelcomeComponent } from './welcome/welcome.component';

/** Sends the user to the welcome screen until they have chosen their languages. */
const onboardedGuard: CanActivateFn = () => {
  const settings = inject(SettingsService);
  const router = inject(Router);
  return settings.isOnboarded() ? true : router.createUrlTree(['/welcome']);
};

export const routes: Routes = [
  { path: '', redirectTo: '/feed', pathMatch: 'full' },
  { path: 'welcome', component: WelcomeComponent },
  { path: 'feed', component: FeedComponent, canActivate: [onboardedGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [onboardedGuard] },
];
