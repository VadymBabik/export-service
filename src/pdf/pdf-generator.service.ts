import { Readable } from 'stream';

import { Injectable } from '@nestjs/common';

import { PinoLogger } from 'nestjs-pino';
import * as PDFDocument from 'pdfkit';

import type { PostExportData } from '@/common/interfaces';

@Injectable()
export class PdfGeneratorService {
  private static readonly PAGE_MARGIN = 50;
  private static readonly TITLE_FONT_SIZE = 24;
  private static readonly META_FONT_SIZE = 11;
  private static readonly CONTENT_FONT_SIZE = 12;
  private static readonly LINE_GAP = 6;

  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(PdfGeneratorService.name);
  }

  /** Генерує PDF-документ для одного поста і повертає readable stream */
  generatePostPdf(post: PostExportData): Readable {
    this.logger.info({ title: post.title }, 'Generating PDF for post');

    const doc = new PDFDocument({
      size: 'A4',
      margins: {
        top: PdfGeneratorService.PAGE_MARGIN,
        bottom: PdfGeneratorService.PAGE_MARGIN,
        left: PdfGeneratorService.PAGE_MARGIN,
        right: PdfGeneratorService.PAGE_MARGIN,
      },
      info: {
        Title: post.title,
        Author: post.authorName,
      },
    });

    this.renderHeader(doc, post);
    this.renderContent(doc, post.content);
    this.renderFooter(doc);

    doc.end();

    return doc as unknown as Readable;
  }

  /** Генерує один PDF-документ зі списком усіх постів і повертає readable stream */
  generateAllPostsPdf(posts: PostExportData[]): Readable {
    this.logger.info({ postCount: posts.length }, 'Generating combined PDF stream for all posts');

    const doc = this.buildCombinedDocument(posts);
    doc.end();

    return doc as unknown as Readable;
  }

  /** Генерує один PDF зі списком усіх постів і повертає як Buffer */
  generateAllPostsPdfToBuffer(posts: PostExportData[]): Promise<Buffer> {
    this.logger.info({ postCount: posts.length }, 'Generating combined PDF buffer for all posts');

    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      const doc = this.buildCombinedDocument(posts);

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (error: Error) => reject(error));

      doc.end();
    });
  }

  /** Генерує PDF і повертає його як Buffer */
  generatePostPdfToBuffer(post: PostExportData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];

      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: PdfGeneratorService.PAGE_MARGIN,
          bottom: PdfGeneratorService.PAGE_MARGIN,
          left: PdfGeneratorService.PAGE_MARGIN,
          right: PdfGeneratorService.PAGE_MARGIN,
        },
        info: {
          Title: post.title,
          Author: post.authorName,
        },
      });

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (error: Error) => reject(error));

      this.renderHeader(doc, post);
      this.renderContent(doc, post.content);
      this.renderFooter(doc);

      doc.end();
    });
  }

  private buildCombinedDocument(posts: PostExportData[]): any {
    const doc = new PDFDocument({
      size: 'A4',
      bufferPages: true,
      margins: {
        top: PdfGeneratorService.PAGE_MARGIN,
        bottom: PdfGeneratorService.PAGE_MARGIN,
        left: PdfGeneratorService.PAGE_MARGIN,
        right: PdfGeneratorService.PAGE_MARGIN,
      },
      info: {
        Title: `All Posts (${posts.length})`,
      },
    });

    this.renderCoverPage(doc, posts.length);

    for (const post of posts) {
      doc.addPage();
      this.renderHeader(doc, post);
      this.renderContent(doc, post.content);
    }

    this.renderFooter(doc);

    return doc;
  }

  private renderCoverPage(doc: any, postCount: number): void {
    doc.moveDown(8);

    doc
      .font('Helvetica-Bold')
      .fontSize(32)
      .fillColor('#1a1a1a')
      .text('Posts Export', { align: 'center' });

    doc.moveDown(1);

    doc
      .font('Helvetica')
      .fontSize(14)
      .fillColor('#666666')
      .text(`${postCount} ${postCount === 1 ? 'post' : 'posts'}`, { align: 'center' });

    doc.moveDown(0.5);

    doc.text(this.formatDate(new Date()), { align: 'center' });

    doc.fillColor('#000000');
  }

  private renderHeader(doc: any, post: PostExportData): void {
    doc
      .font('Helvetica-Bold')
      .fontSize(PdfGeneratorService.TITLE_FONT_SIZE)
      .text(post.title, { lineGap: PdfGeneratorService.LINE_GAP });

    doc.moveDown(0.5);

    const lineY = doc.y;
    doc
      .strokeColor('#cccccc')
      .lineWidth(1)
      .moveTo(PdfGeneratorService.PAGE_MARGIN, lineY)
      .lineTo(doc.page.width - PdfGeneratorService.PAGE_MARGIN, lineY)
      .stroke();

    doc.moveDown(0.5);

    const formattedDate = this.formatDate(post.createdAt);

    doc
      .font('Helvetica')
      .fontSize(PdfGeneratorService.META_FONT_SIZE)
      .fillColor('#666666')
      .text(`Author: ${post.authorName}`, { continued: true })
      .text(`    |    Created: ${formattedDate}`, { align: 'left' });

    doc.moveDown(1.5);

    doc.fillColor('#000000');
  }

  private renderContent(doc: any, content: string): void {
    doc.font('Helvetica').fontSize(PdfGeneratorService.CONTENT_FONT_SIZE).text(content, {
      lineGap: PdfGeneratorService.LINE_GAP,
      align: 'left',
    });
  }

  private renderFooter(doc: any): void {
    const { start, count } = doc.bufferedPageRange();

    for (let i = start; i < start + count; i++) {
      doc.switchToPage(i);

      const originalBottom = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#999999')
        .text(`Page ${i + 1} of ${count}`, 0, doc.page.height - 30, {
          align: 'center',
          width: doc.page.width,
          lineBreak: false,
        });

      doc.page.margins.bottom = originalBottom;
    }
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
