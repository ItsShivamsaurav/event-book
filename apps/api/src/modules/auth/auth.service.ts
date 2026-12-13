import {
  ConflictException,
  Injectable,
  NotImplementedException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import bcrypt from 'bcrypt';
import { User, UserRole } from '../../database/models/user.model.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

export interface AuthUserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    private readonly jwtService: JwtService,
  ) {}

  // Creates a user account only when the email is unused and stores a bcrypt hash.
  async register(dto: RegisterDto): Promise<AuthUserResponse> {
    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.userModel.findOne({ where: { email } });

    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const password = await bcrypt.hash(dto.password, 12);
    const user = await this.userModel.create({
      name: dto.name.trim(),
      email,
      password,
      role: dto.role ?? UserRole.USER,
      isActive: true,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }

  // Verifies credentials and returns a signed JWT with public user details.
  async login(
    dto: LoginDto,
  ): Promise<{ accessToken: string; user: AuthUserResponse }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.userModel.findOne({ where: { email } });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
