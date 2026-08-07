import { Component } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { User } from '../../models/user';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  user: User = { name: '', email: '', password: '' };
  message = '';

  constructor(private api: ApiService) {}

  register() {
    this.api.register(this.user).subscribe({
      next: () => this.message = 'Registration successful. Check your email for verification link.',
      error: err => this.message = err.error?.message || 'Registration failed.'
    });
  }
}