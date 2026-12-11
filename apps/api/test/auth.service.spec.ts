import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../src/modules/auth/auth.service.js';
import type { LoginDto } from '../src/modules/auth/dto/login.dto.js';
import type { RegisterDto } from '../src/modules/auth/dto/register.dto.js';

vi.mock('bcrypt', () => ({
  default: {
    hash: vi.fn(),
    compare: vi.fn(),
  },
}));

describe('AuthService', () => {
  const userModel = {
    findOne: vi.fn(),
    create: vi.fn(),
  };

  const jwt = {
    signAsync: vi.fn(),
  };

  let service: AuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AuthService(userModel as never, jwt as unknown as JwtService);
  });

  // Documents the registration behavior for new users.
  it('registers a new user with a hashed password', async () => {
    const dto: RegisterDto = {
      name: 'Shivam Saurav',
      email: 'shivamsaurav@example.com',
      password: 'shivamsaurav123',
    };

    userModel.findOne.mockResolvedValue(null);
    vi.mocked(bcrypt.hash).mockResolvedValue('$2b$hashed-password' as never);
    userModel.create.mockResolvedValue({
      id: 'user-1',
      name: dto.name,
      email: dto.email,
      role: 'USER',
      // isActive: true,
    });

    const result = await service.register(dto);

    expect(bcrypt.hash).toHaveBeenCalledWith(dto.password, 12);
    expect(userModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: dto.name,
        email: dto.email,
        password: '$2b$hashed-password',
        role: 'USER',
      }),
    );
    expect(result).toEqual({
      id: 'user-1',
      name: dto.name,
      email: dto.email,
      role: 'USER',
      // isActive: true,
    });
  });

  // Documents duplicate-email rejection during registration.
  it('rejects an email that is already registered', async () => {
    userModel.findOne.mockResolvedValue({ id: 'existing-user' });

    await expect(
      service.register({
        name: 'Shivam Saurav',
        email: 'shivamsaurav@example.com',
        password: 'shivamsaurav123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  // Documents successful credential verification and token issuance.
  it('returns a real JWT response for valid credentials', async () => {
    const dto: LoginDto = {
      email: 'shivamsaurav@example.com',
      password: 'shivamsaurav123',
    };

    userModel.findOne.mockResolvedValue({
      id: 'user-1',
      name: 'Shivam Saurav',
      email: dto.email,
      password: '$2b$hashed-password',
      role: 'USER',
      isActive: true,
    });
    vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
    jwt.signAsync.mockResolvedValue('signed.jwt.token');

    const result = await service.login(dto);

    expect(bcrypt.compare).toHaveBeenCalledWith(
      dto.password,
      '$2b$hashed-password',
    );
    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: 'user-1',
      email: dto.email,
      role: 'USER',
    });
    expect(result.accessToken).toBe('signed.jwt.token');
    expect(result.user).toEqual({
      id: 'user-1',
      name: 'Shivam Saurav',
      email: dto.email,
      role: 'USER',
    });
  });

  // Documents that invalid credentials do not reveal account details.
  it('rejects invalid credentials', async () => {
    userModel.findOne.mockResolvedValue(null);

    await expect(
      service.login({
        email: 'missing@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
