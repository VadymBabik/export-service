import { Processor, WorkerHost } from '@nestjs/bullmq';

import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import { createElement } from 'react';

import type { PostExportData } from '@/common/interfaces';
import { CsvGeneratorService } from '@/csv/csv-generator.service';
import { MailSenderService, type MailAttachment } from '@/mail/mail-sender.service';
import { PostsExportEmail } from '@/mail/templates';
import { PdfGeneratorService } from '@/pdf/pdf-generator.service';

import {
  EXPORT_CSV_EMAIL_JOB,
  EXPORT_EMAIL_COMBINED_JOB,
  EXPORT_EMAIL_JOB,
  EXPORT_QUEUE,
} from './constants';

interface ProtoPostData {
  title: string;
  content: string;
  author_name: string;
  created_at: string;
}

export interface ExportJobData {
  posts: ProtoPostData[];
  userEmail: string;
  userName: string;
}

interface ExportJobResult {
  fileCount: number;
  completedAt: string;
}

@Processor(EXPORT_QUEUE)
export class ExportProcessor extends WorkerHost {
  constructor(
    private readonly pdfGenerator: PdfGeneratorService,
    private readonly csvGenerator: CsvGeneratorService,
    private readonly mailSender: MailSenderService,
    private readonly logger: PinoLogger,
  ) {
    super();
    this.logger.setContext(ExportProcessor.name);
  }

  async process(job: Job<ExportJobData>): Promise<ExportJobResult> {
    this.logger.info(
      { jobId: job.id, jobName: job.name, userEmail: job.data.userEmail },
      'Processing export job',
    );

    try {
      if (job.name === EXPORT_EMAIL_JOB) {
        return await this.processEmailExport(job);
      }

      if (job.name === EXPORT_EMAIL_COMBINED_JOB) {
        return await this.processCombinedEmailExport(job);
      }

      if (job.name === EXPORT_CSV_EMAIL_JOB) {
        return await this.processCsvEmailExport(job);
      }

      throw new Error(`Unknown job name: ${job.name}`);
    } catch (error) {
      this.logger.error(
        { jobId: job.id, jobName: job.name, error: (error as Error).message },
        'Export job processing failed',
      );
      throw error;
    }
  }

  /** Генерує PDF для кожного поста і відправляє на email як вкладення */
  private async processEmailExport(job: Job<ExportJobData>): Promise<ExportJobResult> {
    const { posts, userEmail, userName } = job.data;

    if (posts.length === 0) {
      return { fileCount: 0, completedAt: new Date().toISOString() };
    }

    const attachments: MailAttachment[] = [];

    for (let i = 0; i < posts.length; i++) {
      const exportData = this.mapToExportData(posts[i]);
      const buffer = await this.pdfGenerator.generatePostPdfToBuffer(exportData);
      const filename = this.buildSafeFilename(posts[i].title, i, 'pdf');

      attachments.push({ filename, content: buffer, contentType: 'application/pdf' });
      await job.updateProgress(Math.round(((i + 1) / posts.length) * 80));
    }

    const template = createElement(PostsExportEmail, {
      name: userName,
      postCount: posts.length,
      format: 'PDF' as const,
    });

    await this.mailSender.send({
      to: userEmail,
      subject: `Your posts export - ${posts.length} PDF files`,
      template,
      attachments,
    });

    await job.updateProgress(100);

    this.logger.info(
      { jobId: job.id, userEmail, fileCount: posts.length },
      'Email PDF export completed',
    );

    return { fileCount: posts.length, completedAt: new Date().toISOString() };
  }

  /** Генерує один PDF з усіма постами і відправляє на email */
  private async processCombinedEmailExport(job: Job<ExportJobData>): Promise<ExportJobResult> {
    const { posts, userEmail, userName } = job.data;

    if (posts.length === 0) {
      return { fileCount: 0, completedAt: new Date().toISOString() };
    }

    const exportDataList = posts.map((p) => this.mapToExportData(p));

    await job.updateProgress(30);

    const buffer = await this.pdfGenerator.generateAllPostsPdfToBuffer(exportDataList);

    await job.updateProgress(70);

    const template = createElement(PostsExportEmail, {
      name: userName,
      postCount: posts.length,
      format: 'PDF' as const,
    });

    await this.mailSender.send({
      to: userEmail,
      subject: `Your posts export - ${posts.length} posts in 1 PDF`,
      template,
      attachments: [
        {
          filename: `all-posts-${Date.now()}.pdf`,
          content: buffer,
          contentType: 'application/pdf',
        },
      ],
    });

    await job.updateProgress(100);

    this.logger.info(
      { jobId: job.id, userEmail, postCount: posts.length },
      'Combined PDF email export completed',
    );

    return { fileCount: 1, completedAt: new Date().toISOString() };
  }

  /** Генерує CSV з усіма постами і відправляє на email */
  private async processCsvEmailExport(job: Job<ExportJobData>): Promise<ExportJobResult> {
    const { posts, userEmail, userName } = job.data;

    if (posts.length === 0) {
      return { fileCount: 0, completedAt: new Date().toISOString() };
    }

    const exportDataList = posts.map((p) => this.mapToExportData(p));

    await job.updateProgress(30);

    const buffer = await this.csvGenerator.generatePostsCsvToBuffer(exportDataList);

    await job.updateProgress(70);

    const template = createElement(PostsExportEmail, {
      name: userName,
      postCount: posts.length,
      format: 'CSV' as const,
    });

    await this.mailSender.send({
      to: userEmail,
      subject: `Your posts export - CSV with ${posts.length} posts`,
      template,
      attachments: [
        {
          filename: `posts-${Date.now()}.csv`,
          content: buffer,
          contentType: 'text/csv',
        },
      ],
    });

    await job.updateProgress(100);

    this.logger.info(
      { jobId: job.id, userEmail, postCount: posts.length },
      'CSV email export completed',
    );

    return { fileCount: 1, completedAt: new Date().toISOString() };
  }

  private mapToExportData(proto: ProtoPostData): PostExportData {
    return {
      title: proto.title,
      content: proto.content,
      authorName: proto.author_name,
      createdAt: new Date(proto.created_at),
    };
  }

  private buildSafeFilename(title: string, index: number, extension: string): string {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40);

    return `${slug || 'post'}-${index}.${extension}`;
  }
}
