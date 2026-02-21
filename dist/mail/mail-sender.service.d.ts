import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import type { ReactElement } from 'react';
export interface MailAttachment {
    filename: string;
    content: Buffer;
    contentType?: string;
}
export interface SendMailOptions {
    to: string;
    subject: string;
    template: ReactElement;
    attachments?: MailAttachment[];
}
export declare class MailSenderService implements OnModuleInit {
    private readonly configService;
    private readonly logger;
    private transporter;
    private fromAddress;
    constructor(configService: ConfigService, logger: PinoLogger);
    onModuleInit(): void;
    send(options: SendMailOptions): Promise<void>;
    verifyConnection(): Promise<boolean>;
}
