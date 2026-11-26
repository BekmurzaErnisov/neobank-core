import { registerAs } from '@nestjs/config';

// Без секрета приложение не должно запускаться:
// запасной секрет в коде виден всем на GitHub, и любой сможет подделать токен.
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET не задан в .env');
  }
  return secret;
}

export default registerAs('jwt', () => ({
  secret: getJwtSecret(),
  signOptions: { expiresIn: '15m' },
}));
