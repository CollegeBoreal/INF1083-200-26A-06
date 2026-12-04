import { Routes } from '@angular/router';
import { SessionComponent } from './auth/session.component';

export const routes: Routes = [
  { path: '', component: SessionComponent },
  { path: '**', redirectTo: '' },
];
