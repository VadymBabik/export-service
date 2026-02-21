export interface LoggerConfig {
    level: string;
}
declare const _default: (() => LoggerConfig) & import("@nestjs/config").ConfigFactoryKeyHost<LoggerConfig>;
export default _default;
