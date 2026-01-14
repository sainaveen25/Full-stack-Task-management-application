import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService, LoginResponse, User } from './auth.service';

describe('AuthService', () => {
    let service: AuthService;
    let httpMock: HttpTestingController;
    let routerSpy: { navigate: jest.Mock };

    const mockUser: User = {
        id: 'user-123',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'admin',
        organizationId: 'org-123',
    };

    const mockLoginResponse: LoginResponse = {
        user: mockUser,
        access_token: 'mock-jwt-token',
    };

    beforeEach(() => {
        routerSpy = { navigate: jest.fn() };

        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                AuthService,
                { provide: Router, useValue: routerSpy },
            ],
        });

        service = TestBed.inject(AuthService);
        httpMock = TestBed.inject(HttpTestingController);


        // Clear localStorage before each test
        localStorage.clear();
    });

    afterEach(() => {
        httpMock.verify();
        localStorage.clear();
    });

    describe('login', () => {
        it('should login successfully and store token', async () => {
            const loginPromise = firstValueFrom(service.login('test@example.com', 'password123'));

            const req = httpMock.expectOne('http://localhost:3333/api/auth/login');
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual({
                email: 'test@example.com',
                password: 'password123',
            });
            req.flush(mockLoginResponse);

            const response = await loginPromise;
            expect(response).toEqual(mockLoginResponse);
            expect(localStorage.getItem('access_token')).toBe('mock-jwt-token');
            expect(localStorage.getItem('current_user')).toContain('test@example.com');
        });

        it('should handle login error', async () => {
            const loginPromise = firstValueFrom(service.login('wrong@example.com', 'wrongpass'));

            const req = httpMock.expectOne('http://localhost:3333/api/auth/login');
            req.flush({ message: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });

            try {
                await loginPromise;
                // Should not reach here
            } catch (error: any) {
                expect(error.status).toBe(401);
                expect(localStorage.getItem('access_token')).toBeNull();
            }
        });
    });

    describe('logout', () => {
        it('should clear storage and navigate to login', () => {
            localStorage.setItem('access_token', 'mock-token');
            localStorage.setItem('current_user', JSON.stringify(mockUser));

            service.logout();

            expect(localStorage.getItem('access_token')).toBeNull();
            expect(localStorage.getItem('current_user')).toBeNull();
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
        });
    });

    describe('getToken', () => {
        it('should return token from localStorage', () => {
            localStorage.setItem('access_token', 'mock-token');
            expect(service.getToken()).toBe('mock-token');
        });

        it('should return null if no token exists', () => {
            expect(service.getToken()).toBeNull();
        });
    });

    describe('isAuthenticated', () => {
        it('should return true if token exists', () => {
            localStorage.setItem('access_token', 'mock-token');
            expect(service.isAuthenticated()).toBe(true);
        });

        it('should return false if no token exists', () => {
            expect(service.isAuthenticated()).toBe(false);
        });
    });

    describe('hasRole', () => {
        beforeEach(() => {
            localStorage.setItem('current_user', JSON.stringify(mockUser));
            service['loadUserFromStorage']();
        });

        it('should return true if user has required role', () => {
            expect(service.hasRole(['admin', 'owner'])).toBe(true);
        });

        it('should return false if user does not have required role', () => {
            expect(service.hasRole(['viewer'])).toBe(false);
        });

        it('should return false if no user is logged in', () => {
            localStorage.clear();
            service['currentUserSubject'].next(null);
            expect(service.hasRole(['admin'])).toBe(false);
        });
    });

    describe('currentUser$', () => {
        it('should emit current user', async () => {
            localStorage.setItem('current_user', JSON.stringify(mockUser));
            service['loadUserFromStorage']();

            const user = await firstValueFrom(service.currentUser$);
            expect(user).toEqual(mockUser);
        });
    });
});
