export interface GrpcConfig {
    url: string;
}
declare const _default: (() => GrpcConfig) & import("@nestjs/config").ConfigFactoryKeyHost<GrpcConfig>;
export default _default;
