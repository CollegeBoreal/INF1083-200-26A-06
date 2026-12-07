import { Component } from '@angular/core';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss'
})
export class AdminDashboard {

  totalUsers = 0;

  constructor(
    private userService: UserService
  ) {

    this.totalUsers =
      this.userService.getUsers().length;
  }
}