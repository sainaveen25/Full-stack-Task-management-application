import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../app.module';

describe('Auth E2E Tests', () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('/api/auth/login (POST)', () => {
        it('should login with valid credentials', () => {
            return request(app.getHttpServer())
                .post('/api/auth/login')
                .send({
                    email: 'admin@acme.com',
                    password: 'password123',
                })
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('access_token');
                    expect(res.body).toHaveProperty('user');
                    expect(res.body.user).toHaveProperty('email', 'admin@acme.com');
                    expect(res.body.user).not.toHaveProperty('password');
                });
        });

        it('should reject invalid credentials', () => {
            return request(app.getHttpServer())
                .post('/api/auth/login')
                .send({
                    email: 'admin@acme.com',
                    password: 'wrongpassword',
                })
                .expect(401);
        });

        it('should reject invalid email format', () => {
            return request(app.getHttpServer())
                .post('/api/auth/login')
                .send({
                    email: 'not-an-email',
                    password: 'password123',
                })
                .expect(400);
        });
    });

    describe('/api/auth/profile (GET)', () => {
        let authToken: string;

        beforeAll(async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({
                    email: 'admin@acme.com',
                    password: 'password123',
                });
            authToken = response.body.access_token;
        });

        it('should return user profile with valid token', () => {
            return request(app.getHttpServer())
                .get('/api/auth/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('email');
                    expect(res.body).not.toHaveProperty('password');
                });
        });

        it('should reject request without token', () => {
            return request(app.getHttpServer())
                .get('/api/auth/profile')
                .expect(401);
        });

        it('should reject invalid token', () => {
            return request(app.getHttpServer())
                .get('/api/auth/profile')
                .set('Authorization', 'Bearer invalid-token')
                .expect(401);
        });
    });
});