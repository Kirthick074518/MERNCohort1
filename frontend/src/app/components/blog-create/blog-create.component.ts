import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Blog } from '../../models/blog';

@Component({
  selector: 'app-blog-create',
  templateUrl: './blog-create.component.html',
  styleUrls: ['./blog-create.component.css']
})
export class BlogCreateComponent {
  blog: Blog = { title: '', content: '' };
  message = '';

  constructor(private api: ApiService, private router: Router) {}

  createBlog() {
    const token = localStorage.getItem('token') || '';
    this.api.createBlog(this.blog, token).subscribe({
      next: () => this.router.navigate(['/blogs']),
      error: err => this.message = err.error?.message || 'Blog creation failed.'
    });
  }
}