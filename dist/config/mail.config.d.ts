export interface MailConfig {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    password: string;
    fromName: string;
    fromAddress: string;
}
declare const _default: (() => MailConfig) & import("@nestjs/config").ConfigFactoryKeyHost<MailConfig>;
export default _default;
