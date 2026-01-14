import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';

describe('LoginComponent', () => {
    let component: LoginComponent;
    let fixture: ComponentFixture<LoginComponent>;
    let authService: jest.Mocked<AuthService>;
    let router: jest.Mocked<Router>;

    beforeEach(async () => {
        const authSpy = {
            login: jest.fn()
        };
        const routerSpy = {
            navigate: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [LoginComponent, ReactiveFormsModule],
            providers: [
                { provide: AuthService, useValue: authSpy },
                { provide: Router, useValue: routerSpy },
            ],
        }).compileComponents();

        authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
        router = TestBed.inject(Router) as jest.Mocked<Router>;

        fixture = TestBed.createComponent(LoginComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Form Validation', () => {
        it('should initialize with empty form', () => {
            expect(component.loginForm.value).toEqual({
                email: '',
                password: '',
            });
        });

        it('should invalidate form with empty fields', () => {
            expect(component.loginForm.valid).toBeFalsy();
        });

        it('should invalidate form with invalid email', () => {
            component.loginForm.patchValue({
                email: 'not-an-email',
                password: 'password123',
            });
            expect(component.loginForm.get('email')?.valid).toBeFalsy();
        });

        it('should invalidate form with short password', () => {
            component.loginForm.patchValue({
                email: 'test@example.com',
                password: '12345',
            });
            expect(component.loginForm.get('password')?.valid).toBeFalsy();
        });

        it('should validate form with valid data', () => {
            component.loginForm.patchValue({
                email: 'test@example.com',
                password: 'password123',
            });
            expect(component.loginForm.valid).toBeTruthy();
        });
    });

    describe('Login Functionality', () => {
        it('should not submit if form is invalid', () => {
            component.loginForm.patchValue({
                email: '',
                password: '',
            });
            component.onSubmit();
            expect(authService.login).not.toHaveBeenCalled();
        });

        it('should login successfully with valid credentials', () => {
            const mockResponse = {
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    firstName: 'Test',
                    lastName: 'User',
                    role: 'admin' as const,
                    organizationId: 'org-123',
                },
                access_token: 'mock-token',
            };

            authService.login.mockReturnValue(of(mockResponse));

            component.loginForm.patchValue({
                email: 'test@example.com',
                password: 'password123',
            });
            component.onSubmit();

            expect(authService.login).toHaveBeenCalledWith('test@example.com', 'password123');
            expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
            expect(component.loading).toBeFalsy();
        });

        it('should handle login error', () => {
            const errorResponse = {
                error: { message: 'Invalid credentials' },
            };

            authService.login.mockReturnValue(throwError(() => errorResponse));

            component.loginForm.patchValue({
                email: 'test@example.com',
                password: 'wrongpassword',
            });
            component.onSubmit();

            expect(component.error).toBe('Invalid credentials');
            expect(component.loading).toBeFalsy();
            expect(router.navigate).not.toHaveBeenCalled();
        });

        it('should set loading state during login', () => {
            authService.login.mockReturnValue(of({
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    firstName: 'Test',
                    lastName: 'User',
                    role: 'admin' as const,
                    organizationId: 'org-123',
                },
                access_token: 'mock-token',
            }));

            component.loginForm.patchValue({
                email: 'test@example.com',
                password: 'password123',
            });

            expect(component.loading).toBeFalsy();
            component.onSubmit();
            expect(authService.login).toHaveBeenCalled();
        });
    });

    describe('Test Account Auto-fill', () => {
        it('should fill credentials when test account is clicked', () => {
            component.fillCredentials('admin@acme.com', 'password123');

            expect(component.loginForm.value).toEqual({
                email: 'admin@acme.com',
                password: 'password123',
            });
        });
    });
});