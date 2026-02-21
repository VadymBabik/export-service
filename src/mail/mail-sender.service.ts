import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { render } from '@react-email/render';
import { PinoLogger } from 'nestjs-pino';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import type { ReactElement } from 'react';

import type { MailConfig } from '@/config/mail.config';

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

@Injectable()
export class MailSenderService implements OnModuleInit {
  private transporter: Transporter;
  private fromAddress: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(MailSenderService.name);
  }

  onModuleInit() {
    const mailConfig = this.configService.get<MailConfig>('mail')!;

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

    this.logger.info(
      { host: mailConfig.host, port: mailConfig.port },
      'Mail transporter initialized',
    );
  }

  /** Відправляє email з React Email шаблоном та опціональними вкладеннями */
  async send(options: SendMailOptions): Promise<void> {
    const { to, subject, template, attachments } = options;

    this.logger.info(
      { to, subject, attachmentCount: attachments?.length ?? 0 },
      'Preparing to send email',
    );

    try {
      const html = await render(template);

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

      this.logger.info(
        { messageId: info.messageId, to, subject, accepted: info.accepted },
        'Email sent successfully',
      );
    } catch (error) {
      this.logger.error(
        { to, subject, error: (error as Error).message },
        'Failed to send email',
      );
      throw error;
    }
  }

  /** Перевіряє з'єднання з SMTP-сервером */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      this.logger.debug('SMTP connection verified');
      return true;
    } catch (error) {
      this.logger.error({ error }, 'SMTP connection verification failed');
      return false;
    }
  }
}
