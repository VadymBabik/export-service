import { Readable } from 'stream';

import { Injectable } from '@nestjs/common';

import { format } from '@fast-csv/format';
import { PinoLogger } from 'nestjs-pino';

import type { PostExportData } from '@/common/interfaces';

@Injectable()
export class CsvGeneratorService {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(CsvGeneratorService.name);
  }

  /** Генерує CSV з усіма постами і повертає readable stream */
  generatePostsCsv(posts: PostExportData[]): Readable {
    this.logger.info({ postCount: posts.length }, 'Generating CSV stream for posts');

    const csvStream = format({
      headers: ['Title', 'Content', 'Author', 'Created At'],
      writeBOM: true,
    });

    for (const post of posts) {
      csvStream.write([post.title, post.content, post.authorName, this.formatDate(post.createdAt)]);
    }

    csvStream.end();

    return csvStream;
  }

  /** Генерує CSV з усіма постами і повертає Buffer */
  generatePostsCsvToBuffer(posts: PostExportData[]): Promise<Buffer> {
    this.logger.info({ postCount: posts.length }, 'Generating CSV buffer for posts');

    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];

      const csvStream = format({
        headers: ['Title', 'Content', 'Author', 'Created At'],
        writeBOM: true,
      });

      csvStream.on('data', (chunk: Buffer) => chunks.push(chunk));
      csvStream.on('end', () => resolve(Buffer.concat(chunks)));
      csvStream.on('error', (error: Error) => reject(error));

      for (const post of posts) {
        csvStream.write([
          post.title,
          post.content,
          post.authorName,
          this.formatDate(post.createdAt),
        ]);
      }

      csvStream.end();
    });
  }

  private formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
