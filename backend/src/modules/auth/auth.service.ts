import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto

    const user = await this.usersService.findByEmail(email)

    if(!user) {
      throw new UnauthorizedException('Неверный Email или пароль')
    }

    const isPasswordEquals = await bcrypt.compare(password, user.passwordHash)
    if(!isPasswordEquals) {
      throw new UnauthorizedException('Неверный Email или пароль')
    }

    const payload = { sub: user.id, email: user.email }

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
    }
  }
  
}
