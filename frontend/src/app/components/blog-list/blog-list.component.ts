import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Blog } from '../../models/blog';

@Component({
  selector: 'app-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.css']
})
export class BlogListComponent implements OnInit {
  blogs: Blog[] = [];
  message = '';

  constructor(private api: ApiService) {}

  ngOnInit() {
    const token = localStorage.getItem('token') || '';
    this.api.getBlogs(token).subscribe({
      next: result => this.blogs = result.blogs || result,
      error: err => this.message = err.error?.message || 'Failed to load blogs.'
    });
  }

  deleteBlog(id: string) {
    if (!confirm('Delete this blog permanently?')) return;

    const token = localStorage.getItem('token') || '';
    this.api.deleteBlog(id, token).subscribe({
      next: () => this.blogs = this.blogs.filter(blog => blog._id !== id),
      error: err => this.message = err.error?.message || 'Delete failed.'
    });
  }
}