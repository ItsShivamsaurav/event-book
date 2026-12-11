import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Registers a new account when authentication is implemented.
  @Post('register')
  @ApiOperation({ summary: 'Register a user (not implemented)' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // Authenticates credentials when authentication is implemented.
  @Post('login')
  @ApiOperation({ summary: 'Log in a user (not implemented)' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
