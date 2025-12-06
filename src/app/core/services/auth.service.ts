import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../models/user.model';

const API_URL = 'http://localhost:8080/api';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  public currentUser = signal<User | null>(null);

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    // Test login for demo purposes
    if (credentials.email === 'test@mindwell.com' && credentials.password === 'test123') {
      const mockResponse: AuthResponse = {
        token: 'mock-jwt-token-for-testing',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@mindwell.com',
          role: 'user',
          createdAt: new Date().toISOString()
        }
      };
      this.setAuth(mockResponse);
      return new Observable(observer => {
        observer.next(mockResponse);
        observer.complete();
      });
    }

    // Admin test login
    if (credentials.email === 'admin@mindwell.com' && credentials.password === 'admin123') {
      const mockResponse: AuthResponse = {
        token: 'mock-jwt-token-for-admin-testing',
        user: {
          id: '2',
          name: 'Admin User',
          email: 'admin@mindwell.com',
          role: 'admin',
          createdAt: new Date().toISOString()
        }
      };
      this.setAuth(mockResponse);
      return new Observable(observer => {
        observer.next(mockResponse);
        observer.complete();
      });
    }

    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, credentials).pipe(
      tap(response => {
        this.setAuth(response);
      })
    );
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register`, data).pipe(
      tap(response => {
        this.setAuth(response);
      })
    );
  }

  loginWithGoogle(token: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/google`, { token }).pipe(
      tap(response => {
        this.setAuth(response);
      })
    );
  }

  loginWithFacebook(token: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/facebook`, { token }).pipe(
      tap(response => {
        this.setAuth(response);
      })
    );
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${API_URL}/auth/me`).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
        this.currentUser.set(user);
        localStorage.setItem('user', JSON.stringify(user));
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === 'admin';
  }

  private setAuth(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
    this.currentUser.set(response.user);
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUserSubject.next(user);
        this.currentUser.set(user);
        // Optionally verify token is still valid
        this.getCurrentUser().subscribe({
          error: () => this.logout()
        });
      } catch (e) {
        this.logout();
      }
    }
  }
}

