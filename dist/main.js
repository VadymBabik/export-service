"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const core_1 = require("@nestjs/core");
const microservices_1 = require("@nestjs/microservices");
const nestjs_pino_1 = require("nestjs-pino");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { bufferLogs: true });
    app.useLogger(app.get(nestjs_pino_1.Logger));
    const grpcUrl = process.env.GRPC_URL || '0.0.0.0:50051';
    app.connectMicroservice({
        transport: microservices_1.Transport.GRPC,
        options: {
            package: 'export',
            protoPath: (0, path_1.join)(process.cwd(), 'proto/export.proto'),
            url: grpcUrl,
        },
    });
    await app.startAllMicroservices();
    await app.listen(3002);
    app.get(nestjs_pino_1.Logger).log(`Export Service gRPC server listening on ${grpcUrl}`);
    app.get(nestjs_pino_1.Logger).log('Export Service HTTP health port listening on 3002');
}
bootstrap();
//# sourceMappingURL=main.js.map