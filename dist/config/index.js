"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisConfig = exports.mailConfig = exports.loggerConfig = exports.grpcConfig = exports.configurations = void 0;
const grpc_config_1 = require("./grpc.config");
exports.grpcConfig = grpc_config_1.default;
const logger_config_1 = require("./logger.config");
exports.loggerConfig = logger_config_1.default;
const mail_config_1 = require("./mail.config");
exports.mailConfig = mail_config_1.default;
const redis_config_1 = require("./redis.config");
exports.redisConfig = redis_config_1.default;
exports.configurations = [grpc_config_1.default, logger_config_1.default, mail_config_1.default, redis_config_1.default];
//# sourceMappingURL=index.js.map