import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  // Admin authorization integration point; role checks are intentionally deferred.
  canActivate(_context: ExecutionContext): boolean {
    return true;
  }
}
