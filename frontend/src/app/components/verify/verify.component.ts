import { Component } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-verify',
  templateUrl: './verify.component.html',
  styleUrls: ['./verify.component.css']
})
export class VerifyComponent {
  message = '';

  constructor(private api: ApiService, private route: ActivatedRoute) {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      if (token) {
        this.api.verify(token).subscribe({
          next: () => this.message = 'Email verified successfully.',
          error: err => this.message = err.error?.message || 'Verification failed.'
        });
      }
    });
  }
}