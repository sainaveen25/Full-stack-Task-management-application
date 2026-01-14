import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.services';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRole } from '@ssangaraju-workspace/data';

describe('AuthService', () => {
    let service: AuthService;
    let jwtService: JwtService;

    const mockUserRepository = {
        findOne: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
    };

    const mockOrganizationRepository = {
        findOne: jest.fn(),
    };

    const mockJwtService = {
        sign: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: getRepositoryToken(User),
                    useValue: mockUserRepository,
                },
                {
                    provide: getRepositoryToken(Organization),
                    useValue: mockOrganizationRepository,
                },
                {
                    provide: JwtService,
                    useValue: mockJwtService,
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        jwtService = module.get<JwtService>(JwtService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('register', () => {
        it('should successfully register a new user', async () => {
            const registerDto = {
                email: 'test@example.com',
                password: 'password123',
                firstName: 'Test',
                lastName: 'User',
                role: UserRole.VIEWER,
                organizationId: 'org-123',
            };

            const mockOrg = { id: 'org-123', name: 'Test Org' };
            const mockUser = {
                id: 'user-123',
                ...registerDto,
                password: 'hashed-password',
            };

            mockUserRepository.findOne.mockResolvedValue(null);
            mockOrganizationRepository.findOne.mockResolvedValue(mockOrg);
            mockUserRepository.create.mockReturnValue(mockUser);
            mockUserRepository.save.mockResolvedValue(mockUser);
            mockJwtService.sign.mockReturnValue('mock-jwt-token');

            const result = await service.register(registerDto);

            expect(result).toHaveProperty('access_token', 'mock-jwt-token');
            expect(result.user).not.toHaveProperty('password');
            expect(mockUserRepository.save).toHaveBeenCalled();
        });

        it('should throw ConflictException if user already exists', async () => {
            const registerDto = {
                email: 'existing@example.com',
                password: 'password123',
                firstName: 'Test',
                lastName: 'User',
                role: UserRole.VIEWER,
                organizationId: 'org-123',
            };

            mockUserRepository.findOne.mockResolvedValue({ id: 'existing-user' });

            await expect(service.register(registerDto)).rejects.toThrow(
                ConflictException
            );
        });
    });

    describe('login', () => {
        it('should return access token for valid credentials', async () => {
            const loginDto = {
                email: 'test@example.com',
                password: 'password123',
            };

            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                password: await bcrypt.hash('password123', 10),
                firstName: 'Test',
                lastName: 'User',
                role: UserRole.VIEWER,
                organizationId: 'org-123',
            };

            mockUserRepository.findOne.mockResolvedValue(mockUser);
            mockJwtService.sign.mockReturnValue('mock-jwt-token');

            const result = await service.login(loginDto);

            expect(result).toHaveProperty('access_token', 'mock-jwt-token');
            expect(result.user).not.toHaveProperty('password');
        });

        it('should throw UnauthorizedException for invalid credentials', async () => {
            mockUserRepository.findOne.mockResolvedValue(null);

            await expect(
                service.login({ email: 'wrong@example.com', password: 'wrong' })
            ).rejects.toThrow(UnauthorizedException);
        });
    });
});