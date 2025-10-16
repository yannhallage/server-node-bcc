import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  url: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_M12YGpbRPESV@ep-rough-sun-a94daxa4-pooler.gwc.azure.neon.tech/neondb?sslmode=require&channel_binding=require',
}));
