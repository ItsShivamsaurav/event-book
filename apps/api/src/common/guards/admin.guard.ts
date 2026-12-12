import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

interface AuthenticatedRequest {
  user?: { role?: 'USER' | 'ADMIN' };
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (request.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Admin access required');
    }

    return true;
  }
}
