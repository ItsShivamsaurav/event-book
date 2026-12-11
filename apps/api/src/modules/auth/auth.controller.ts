import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Registers a new account with a normalized email and hashed password.
  @Post('register')
  @ApiOperation({ summary: 'Register a user' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // Authenticates credentials and returns a signed JWT.
  @Post('login')
  @ApiOperation({ summary: 'Log in a user and receive a JWT' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
