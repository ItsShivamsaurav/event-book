import { UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AuthGuard } from '../src/common/guards/auth.guard.js';

function createContext(headers: Record<string, string | undefined>) {
  const request: {
    headers: Record<string, string | undefined>;
    user?: { id: string; email: string; role: 'USER' | 'ADMIN' };
  } = { headers };
  return {
    context: {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext,
    request,
  };
}

describe('AuthGuard', () => {
  // Verifies that missing bearer authentication is rejected
  it('rejects a request without a bearer token', async () => {
    const jwtService = { verifyAsync: vi.fn() };
    const guard = new AuthGuard(jwtService as never);
    const { context } = createContext({});

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  // Verifies that a valid token is attached to the request as the user
  it('allows a valid bearer token', async () => {
    const jwtService = {
      verifyAsync: vi.fn().mockResolvedValue({
        sub: 'user-1',
        email: 'shivam@example.com',
        role: 'USER',
      }),
    };
    const guard = new AuthGuard(jwtService as never);
    const { context, request } = createContext({
      authorization: 'Bearer valid.token',
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toEqual(
      expect.objectContaining({ id: 'user-1', email: 'shivam@example.com' }),
    );
  });

  // Verifies that malformed or expired tokens are rejected
  it('rejects an invalid bearer token', async () => {
    const jwtService = {
      verifyAsync: vi.fn().mockRejectedValue(new Error('invalid token')),
    };
    const guard = new AuthGuard(jwtService as never);
    const { context } = createContext({ authorization: 'Bearer bad.token' });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
