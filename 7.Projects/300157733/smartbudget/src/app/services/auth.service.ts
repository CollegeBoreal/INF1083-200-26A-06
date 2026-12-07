import { Injectable } from '@angular/core';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private currentUser: User | null = null;

  login(email: string, password: string): boolean {

    if (
      email === 'admin@smartbudget.com' &&
      password === 'admin123'
    ) {

      this.currentUser = {
        id: 1,
        fullName: 'Administrateur',
        email: email,
        password: password,
        role: 'ADMIN',
        subscriptionType: 'PREMIUM',
        trialDaysRemaining: 0,
        isDarkMode: false,
        createdAt: new Date()
      };

      return true;
    }

    return false;
  }

  logout(): void {
    this.currentUser = null;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }
}