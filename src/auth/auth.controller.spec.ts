import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ThrottlerModule } from '@nestjs/throttler';
import { Role } from '@prisma/client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockAuthService: any = {
  signup: jest.fn(),
  login: jest.fn(),
  refresh: jest.fn(),
  logout: jest.fn(),
  resetPassword: jest.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }])],
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  const tokens = { accessToken: 'access-token', refreshToken: 'refresh-token' };

  describe('signup', () => {
    it('delegates to authService.signup and returns tokens', async () => {
      mockAuthService.signup.mockResolvedValue(tokens);

      const result = await controller.signup({
        email: 'user@test.com',
        password: 'password123',
      });

      expect(mockAuthService.signup).toHaveBeenCalledWith({
        email: 'user@test.com',
        password: 'password123',
      });
      expect(result).toEqual(tokens);
    });
  });

  describe('login', () => {
    it('delegates to authService.login and returns tokens', async () => {
      mockAuthService.login.mockResolvedValue(tokens);

      const result = await controller.login({
        email: 'user@test.com',
        password: 'password123',
      });

      expect(mockAuthService.login).toHaveBeenCalledWith({
        email: 'user@test.com',
        password: 'password123',
      });
      expect(result).toEqual(tokens);
    });
  });

  describe('refresh', () => {
    it('delegates to authService.refresh with userId, email, and role', async () => {
      mockAuthService.refresh.mockResolvedValue(tokens);

      const result = await controller.refresh('user-1', 'user@test.com', Role.APPRENANT);

      expect(mockAuthService.refresh).toHaveBeenCalledWith(
        'user-1',
        'user@test.com',
        Role.APPRENANT,
      );
      expect(result).toEqual(tokens);
    });
  });

  describe('logout', () => {
    it('delegates to authService.logout with userId', async () => {
      mockAuthService.logout.mockResolvedValue(undefined);

      await controller.logout('user-1');

      expect(mockAuthService.logout).toHaveBeenCalledWith('user-1');
    });
  });

  describe('resetPassword', () => {
    it('delegates to authService.resetPassword with email', async () => {
      const msg = { message: 'If this email is registered, a reset link has been sent.' };
      mockAuthService.resetPassword.mockResolvedValue(msg);

      const result = await controller.resetPassword({ email: 'user@test.com' });

      expect(mockAuthService.resetPassword).toHaveBeenCalledWith('user@test.com');
      expect(result).toEqual(msg);
    });
  });

  describe('me', () => {
    it('returns success response with user profile from JWT claims', () => {
      const result = controller.me('user-1', 'user@test.com', Role.FORMATEUR);

      expect(result).toEqual({
        success: true,
        data: { id: 'user-1', email: 'user@test.com', role: Role.FORMATEUR },
      });
    });
  });
});
