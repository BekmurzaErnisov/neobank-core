import { Request } from 'express';

// То, что JwtAuthGuard кладёт в req.user после проверки токена
export interface RequestWithUser extends Request {
  user: {
    sub: string;
    email: string;
  };
}
