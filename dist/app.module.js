"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nestjs_pino_1 = require("nestjs-pino");
const config_2 = require("./config");
const export_module_1 = require("./export/export.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: config_2.configurations,
                envFilePath: '.env',
                cache: true,
            }),
            nestjs_pino_1.LoggerModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const loggerConfig = configService.get('logger');
                    const isDevelopment = process.env.NODE_ENV === 'development';
                    return {
                        pinoHttp: {
                            level: loggerConfig.level,
                            transport: isDevelopment
                                ? {
                                    target: 'pino-pretty',
                                    options: {
                                        colorize: true,
                                        translateTime: 'SYS:HH:MM:ss.l',
                                        ignore: 'pid,hostname',
                                        singleLine: false,
                                    },
                                }
                                : undefined,
                            customProps: () => ({
                                context: 'ExportService',
                            }),
                        },
                    };
                },
            }),
            bullmq_1.BullModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const redisConfig = configService.get('redis');
                    return {
                        connection: {
                            host: redisConfig.host,
                            port: redisConfig.port,
                        },
                    };
                },
            }),
            export_module_1.ExportModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map