import { join } from 'path';

import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

import { Logger } from 'nestjs-pino';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));

  const grpcUrl = process.env.GRPC_URL || '0.0.0.0:50051';

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'export',
      protoPath: join(process.cwd(), 'proto/export.proto'),
      url: grpcUrl,
    },
  });

  await app.startAllMicroservices();
  await app.listen(3002);

  app.get(Logger).log(`Export Service gRPC server listening on ${grpcUrl}`);
  app.get(Logger).log('Export Service HTTP health port listening on 3002');
}

bootstrap();
