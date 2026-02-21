import grpcConfig from './grpc.config';
import loggerConfig from './logger.config';
import mailConfig from './mail.config';
import redisConfig from './redis.config';
export declare const configurations: (((() => import("./grpc.config").GrpcConfig) & import("@nestjs/config").ConfigFactoryKeyHost<import("./grpc.config").GrpcConfig>) | ((() => import("./logger.config").LoggerConfig) & import("@nestjs/config").ConfigFactoryKeyHost<import("./logger.config").LoggerConfig>) | ((() => import("./redis.config").RedisConfig) & import("@nestjs/config").ConfigFactoryKeyHost<import("./redis.config").RedisConfig>))[];
export { grpcConfig, loggerConfig, mailConfig, redisConfig };
