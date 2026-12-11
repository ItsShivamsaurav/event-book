import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  // Authentication guard integration point; JWT validation is intentionally deferred.
  canActivate(_context: ExecutionContext): boolean {
    return true;
  }
}
