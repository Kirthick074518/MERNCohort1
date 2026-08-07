import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user';
import { Blog } from '../models/blog';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  register(user: User): Observable<any> {
    return this.http.post(`${this.baseUrl}/user/register`, user);
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/user/login`, credentials);
  }

  getUsers(token: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/all`, this.authHeaders(token));
  }

  verify(token: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/verify`, { params: { token } });
  }

  createBlog(blog: Blog, token: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/entity/create`, blog, this.authHeaders(token));
  }

  getBlogs(token: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/entity/all`, this.authHeaders(token));
  }

  getBlog(id: string, token: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/entity/details/${id}`, this.authHeaders(token));
  }

  deleteBlog(id: string, token: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/entity/delete/${id}`, this.authHeaders(token));
  }

  private authHeaders(token: string) {
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }
}