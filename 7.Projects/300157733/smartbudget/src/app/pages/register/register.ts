import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {

  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  register(): void {

    if (this.password !== this.confirmPassword) {
      alert('Les mots de passe ne correspondent pas.');
      return;
    }

    const user: User = {
      id: this.userService.getNextId(),
      fullName: this.fullName,
      email: this.email,
      password: this.password,
      role: 'USER',
      subscriptionType: 'FREE_TRIAL',
      trialDaysRemaining: 60,
      isDarkMode: false,
      createdAt: new Date()
    };

    this.userService.addUser(user);

    alert(
      'Compte créé avec succès !\n\nEssai gratuit de 60 jours activé.'
    );

    this.router.navigate(['/dashboard']);
  }
}