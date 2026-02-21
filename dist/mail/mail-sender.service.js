"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MailSenderService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailSenderService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const render_1 = require("@react-email/render");
const nestjs_pino_1 = require("nestjs-pino");
const nodemailer = require("nodemailer");
let MailSenderService = MailSenderService_1 = class MailSenderService {
    constructor(configService, logger) {
        this.configService = configService;
        this.logger = logger;
        this.logger.setContext(MailSenderService_1.name);
    }
    onModuleInit() {
        const mailConfig = this.configService.get('mail');
        this.transporter = nodemailer.createTransport({
            host: mailConfig.host,
            port: mailConfig.port,
            secure: mailConfig.secure,
            auth: {
                user: mailConfig.user,
                pass: mailConfig.password,
            },
        });
        this.fromAddress = `"${mailConfig.fromName}" <${mailConfig.fromAddress}>`;
        this.logger.info({ host: mailConfig.host, port: mailConfig.port }, 'Mail transporter initialized');
    }
    async send(options) {
        const { to, subject, template, attachments } = options;
        this.logger.info({ to, subject, attachmentCount: attachments?.length ?? 0 }, 'Preparing to send email');
        try {
            const html = await (0, render_1.render)(template);
            const mailOptions = {
                from: this.fromAddress,
                to,
                subject,
                html,
                attachments: attachments?.map((att) => ({
                    filename: att.filename,
                    content: att.content,
                    contentType: att.contentType ?? 'application/pdf',
                })),
            };
            const info = await this.transporter.sendMail(mailOptions);
            this.logger.info({ messageId: info.messageId, to, subject, accepted: info.accepted }, 'Email sent successfully');
        }
        catch (error) {
            this.logger.error({ to, subject, error: error.message }, 'Failed to send email');
            throw error;
        }
    }
    async verifyConnection() {
        try {
            await this.transporter.verify();
            this.logger.debug('SMTP connection verified');
            return true;
        }
        catch (error) {
            this.logger.error({ error }, 'SMTP connection verification failed');
            return false;
        }
    }
};
exports.MailSenderService = MailSenderService;
exports.MailSenderService = MailSenderService = MailSenderService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        nestjs_pino_1.PinoLogger])
], MailSenderService);
//# sourceMappingURL=mail-sender.service.js.map