import grpcConfig from './grpc.config';
import loggerConfig from './logger.config';
import mailConfig from './mail.config';
import redisConfig from './redis.config';

export const configurations = [grpcConfig, loggerConfig, mailConfig, redisConfig];

export { grpcConfig, loggerConfig, mailConfig, redisConfig };
