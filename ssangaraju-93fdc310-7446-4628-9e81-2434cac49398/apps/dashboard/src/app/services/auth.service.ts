import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: 'owner' | 'admin' | 'viewer';
    organizationId: string;
}

export interface LoginResponse {
    user: User;
    access_token: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:3333/api';
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        this.loadUserFromStorage();
    }

    login(email: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { email, password })
            .pipe(
                tap(response => {
                    console.log('Login Response:', response);
                    console.log('Token:', response.access_token);
                    this.setSession(response);

                    // Verify token was saved
                    const savedToken = localStorage.getItem('access_token');
                    console.log('Token saved to localStorage:', savedToken ? 'Yes' : 'No');
                })
            );
    }


    logout(): void {
        localStorage.removeItem('access_token');
        localStorage.removeItem('current_user');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        const token = localStorage.getItem('access_token');
        console.log('Getting token from localStorage:', token ? 'Found' : 'Not found');
        return token;
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    getCurrentUser(): User | null {
        return this.currentUserSubject.value;
    }

    hasRole(roles: string[]): boolean {
        const user = this.getCurrentUser();
        return user ? roles.includes(user.role) : false;
    }

    private setSession(authResult: LoginResponse): void {
        localStorage.setItem('access_token', authResult.access_token);
        localStorage.setItem('current_user', JSON.stringify(authResult.user));
        this.currentUserSubject.next(authResult.user);
    }

    private loadUserFromStorage(): void {
        const userStr = localStorage.getItem('current_user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                this.currentUserSubject.next(user);
            } catch (e) {
                console.error('Error parsing user from storage', e);
            }
        }
    }
}