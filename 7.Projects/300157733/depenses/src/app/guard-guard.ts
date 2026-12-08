import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const authGuard: CanActivateFn = () => {
  const a = inject(Auth), r = inject(Router);
  return a.current() ? true : r.parseUrl('/login');
};
export const adminGuard: CanActivateFn = () => {
  const a = inject(Auth), r = inject(Router);
  return a.isAdmin() ? true : r.parseUrl('/login');
};
