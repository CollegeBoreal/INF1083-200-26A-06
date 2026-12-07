import { Injectable } from '@angular/core';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private users: User[] = [];

  constructor() {

    const admin: User = {
      id: 1,
      fullName: 'Administrateur',
      email: 'admin@smartbudget.com',
      password: 'admin123',
      role: 'ADMIN',
      subscriptionType: 'PREMIUM',
      trialDaysRemaining: 0,
      isDarkMode: false,
      createdAt: new Date()
    };

    this.users.push(admin);
  }

  getUsers(): User[] {
    return this.users;
  }

  addUser(user: User): void {
    this.users.push(user);
  }

  getNextId(): number {
    return this.users.length + 1;
  }
}