import { registerAs } from "@nestjs/config";

export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'super_secret_bank_key_2026',
  expiresIn: '15m'
}))