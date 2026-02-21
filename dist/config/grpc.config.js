"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('grpc', () => ({
    url: process.env.GRPC_URL || '0.0.0.0:50051',
}));
//# sourceMappingURL=grpc.config.js.map