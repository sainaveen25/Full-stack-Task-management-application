import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('AuthGuard', () => {
    let guard: AuthGuard;
    let authService: jest.Mocked<AuthService>;
    let router: jest.Mocked<Router>;

    beforeEach(() => {
        const authSpy = {
            isAuthenticated: jest.fn(),
            hasRole: jest.fn()
        };
        const routerSpy = {
            navigate: jest.fn()
        };

        TestBed.configureTestingModule({
            providers: [
                AuthGuard,
                { provide: AuthService, useValue: authSpy },
                { provide: Router, useValue: routerSpy },
            ],
        });

        guard = TestBed.inject(AuthGuard);
        authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
        router = TestBed.inject(Router) as jest.Mocked<Router>;
    });

    it('should be created', () => {
        expect(guard).toBeTruthy();
    });

    it('should allow access if user is authenticated', () => {
        authService.isAuthenticated.mockReturnValue(true);

        const result = guard.canActivate({} as any, {} as any);

        expect(result).toBeTruthy();
        expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should deny access and redirect to login if user is not authenticated', () => {
        authService.isAuthenticated.mockReturnValue(false);

        const result = guard.canActivate({} as any, { url: '/dashboard' } as any);

        expect(result).toBeFalsy();
        expect(router.navigate).toHaveBeenCalledWith(['/login'], {
            queryParams: { returnUrl: '/dashboard' },
        });
    });

    it('should check role if required roles are specified', () => {
        authService.isAuthenticated.mockReturnValue(true);
        authService.hasRole.mockReturnValue(true);

        const route = { data: { roles: ['admin'] } } as any;
        const result = guard.canActivate(route, {} as any);

        expect(result).toBeTruthy();
        expect(authService.hasRole).toHaveBeenCalledWith(['admin']);
    });

    it('should deny access if user does not have required role', () => {
        authService.isAuthenticated.mockReturnValue(true);
        authService.hasRole.mockReturnValue(false);

        const route = { data: { roles: ['owner'] } } as any;
        const result = guard.canActivate(route, {} as any);

        expect(result).toBeFalsy();
        expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
    });
});