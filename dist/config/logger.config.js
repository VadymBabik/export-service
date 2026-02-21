"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('logger', () => ({
    level: process.env.LOG_LEVEL || 'debug',
}));
//# sourceMappingURL=logger.config.js.map