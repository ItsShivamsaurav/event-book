import { Injectable, NotImplementedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  // TODO: Implement registration in the authentication phase.
  register(_dto: RegisterDto): never {
    throw new NotImplementedException('Registration is not implemented yet');
  }

  // TODO: Implement login and JWT issuance in the authentication phase.
  login(_dto: LoginDto): never {
    throw new NotImplementedException('Login is not implemented yet');
  }
}
