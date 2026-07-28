import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new UnauthorizedException('Отсутствует заголовок авторизации');
      }

      const parts = authHeader.split(' ');
      if (parts.length !== 2 || parts[0] !== 'Bearer') {
        throw new UnauthorizedException('Неверный формат токена');
      }

      const token = parts[1];
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET || 'super_secret_bank_key_2026',
      });

      req.user = payload;
      return true;
    } catch (e) {
      throw new UnauthorizedException('Токен невалиден или просрочен');
    }
  }
}
