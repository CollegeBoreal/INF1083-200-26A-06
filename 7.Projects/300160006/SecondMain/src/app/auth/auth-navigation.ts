import { Injectable, signal } from '@angular/core';

@Injectable()
export class AuthNavigation {
  readonly screen = signal<'login' | 'register' | 'forgot-password'>('login');
  set(screen: 'login' | 'register' | 'forgot-password') { this.screen.set(screen); }
}
