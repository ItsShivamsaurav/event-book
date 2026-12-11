import { NotImplementedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../src/modules/auth/auth.service.js';
import type { LoginDto } from '../src/modules/auth/dto/login.dto.js';
import type { RegisterDto } from '../src/modules/auth/dto/register.dto.js';

describe('AuthService placeholders', () => {
  const service = new AuthService();

  // Documents that registration is intentionally unavailable in this phase
  it('returns 501 when registration is called', () => {
    const dto: RegisterDto = {
      name: 'Shivam Saurav',
      email: 'shivamsaurav@example.com',
      password: 'securePassword123',
    };

    try {
      service.register(dto);
      throw new Error('Expected register to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(NotImplementedException);
      expect((error as NotImplementedException).getStatus()).toBe(501);
    }
  });

  // Documents that login is intentionally unavailable in this phase
  it('returns 501 when login is called', () => {
    const dto: LoginDto = {
      email: 'shivamsaurav@example.com',
      password: 'shivamsaurav123',
    };

    try {
      service.login(dto);
      throw new Error('Expected login to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(NotImplementedException);
      expect((error as NotImplementedException).getStatus()).toBe(501);
    }
  });
});
