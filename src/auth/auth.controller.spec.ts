import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let app: INestApplication;
  const authService = {
    register: vi.fn(),
    login: vi.fn(),
    forgotPassword: vi.fn(),
    passwordRecovery: vi.fn(),
    verifyPassword: vi.fn(),
  };

  const registerPayload = {
    nama: 'Budi Santoso',
    email: 'budi@example.com',
    phone: '081234567890',
    alamat: 'Jl. Merdeka No. 1, Tegal',
    password: 'password123',
    confirmPassword: 'password123',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.clearAllMocks();
  });

  it('registers a user via POST /auth/register', async () => {
    const response = {
      message: 'Registrasi berhasil',
      user: { id: 'user-id', email: registerPayload.email },
    };
    authService.register.mockResolvedValue(response);

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(registerPayload)
      .expect(201)
      .expect(response);

    expect(authService.register).toHaveBeenCalledWith(registerPayload);
  });

  it('logs in a user via POST /auth/login', async () => {
    const response = {
      message: 'User berhasil login',
      accessToken: 'jwt.token.signature',
      user: { id: 'user-id', email: registerPayload.email },
    };
    authService.login.mockResolvedValue(response);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: registerPayload.email, password: 'password123' })
      .expect(200)
      .expect(response);

    expect(authService.login).toHaveBeenCalledWith({
      email: registerPayload.email,
      password: 'password123',
    });
  });

  it('requests password reset token via POST /auth/forgot-password', async () => {
    const response = {
      message: 'Token reset password berhasil dibuat',
      resetToken: 'reset-token',
      expiresAt: '2026-11-30T15:00:00.000Z',
    };
    authService.forgotPassword.mockResolvedValue(response);

    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email: registerPayload.email })
      .expect(200)
      .expect(response);

    expect(authService.forgotPassword).toHaveBeenCalledWith({
      email: registerPayload.email,
    });
  });

  it('recovers password via PATCH /auth/password-recovery', async () => {
    const payload = {
      email: registerPayload.email,
      resetToken: 'reset-token',
      newPassword: 'newpassword123',
      confirmPassword: 'newpassword123',
    };
    const response = { message: 'Password berhasil diubah' };
    authService.passwordRecovery.mockResolvedValue(response);

    await request(app.getHttpServer())
      .patch('/auth/password-recovery')
      .send(payload)
      .expect(200)
      .expect(response);

    expect(authService.passwordRecovery).toHaveBeenCalledWith(payload);
  });

  it('verifies password via POST /auth/verify-password', async () => {
    const payload = {
      email: registerPayload.email,
      password: 'password123',
    };
    const response = { message: 'Password sesuai', isValid: true };
    authService.verifyPassword.mockResolvedValue(response);

    await request(app.getHttpServer())
      .post('/auth/verify-password')
      .send(payload)
      .expect(200)
      .expect(response);

    expect(authService.verifyPassword).toHaveBeenCalledWith(payload);
  });

  it('rejects invalid payload with 400', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'bukan-email', password: '' })
      .expect(400);

    expect(authService.login).not.toHaveBeenCalled();
  });
});
