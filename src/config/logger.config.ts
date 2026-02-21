import { registerAs } from '@nestjs/config';

export interface LoggerConfig {
  level: string;
}

export default registerAs(
  'logger',
  (): LoggerConfig => ({
    level: process.env.LOG_LEVEL || 'debug',
  }),
);
