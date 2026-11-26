import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getJwtSecret } from '../../config/jwt.config';
import type { RequestWithUser } from '../../common/request-with-user.interface';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<RequestWithUser>();

    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('Отсутствует заголовок авторизации');
    }

    const [type, token] = authHeader.split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Неверный формат токена');
    }

    try {
      req.user = this.jwtService.verify<RequestWithUser['user']>(token, {
        secret: getJwtSecret(),
      });
      return true;
    } catch {
      throw new UnauthorizedException('Токен невалиден или просрочен');
    }
  }
}
