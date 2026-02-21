import { registerAs } from '@nestjs/config';

export interface GrpcConfig {
  url: string;
}

export default registerAs(
  'grpc',
  (): GrpcConfig => ({
    url: process.env.GRPC_URL || '0.0.0.0:50051',
  }),
);
