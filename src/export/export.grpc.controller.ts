import { Readable } from 'stream';

import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

import { PinoLogger } from 'nestjs-pino';
import { Observable, Subject } from 'rxjs';

import type { PostExportData } from '@/common/interfaces';
import { CsvGeneratorService } from '@/csv/csv-generator.service';
import { PdfGeneratorService } from '@/pdf/pdf-generator.service';

interface ProtoPostData {
  title: string;
  content: string;
  author_name: string;
  created_at: string;
}

interface SinglePdfRequest {
  post: ProtoPostData;
}

interface CombinedPdfRequest {
  posts: ProtoPostData[];
}

interface CsvRequest {
  posts: ProtoPostData[];
}

interface FileChunk {
  data: Buffer;
}

interface HealthResponse {
  healthy: boolean;
  active_jobs: number;
}

@Controller()
export class ExportGrpcController {
  constructor(
    private readonly pdfGenerator: PdfGeneratorService,
    private readonly csvGenerator: CsvGeneratorService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(ExportGrpcController.name);
  }

  @GrpcMethod('ExportService', 'GenerateSinglePdf')
  generateSinglePdf(request: SinglePdfRequest): Observable<FileChunk> {
    this.logger.info({ title: request.post.title }, 'gRPC: Generating single PDF');

    const exportData = this.mapToExportData(request.post);
    const stream = this.pdfGenerator.generatePostPdf(exportData);

    return this.readableToObservable(stream);
  }

  @GrpcMethod('ExportService', 'GenerateCombinedPdf')
  generateCombinedPdf(request: CombinedPdfRequest): Observable<FileChunk> {
    this.logger.info({ postCount: request.posts.length }, 'gRPC: Generating combined PDF');

    const exportDataList = request.posts.map((p) => this.mapToExportData(p));
    const stream = this.pdfGenerator.generateAllPostsPdf(exportDataList);

    return this.readableToObservable(stream);
  }

  @GrpcMethod('ExportService', 'GenerateCsv')
  generateCsv(request: CsvRequest): Observable<FileChunk> {
    this.logger.info({ postCount: request.posts.length }, 'gRPC: Generating CSV');

    const exportDataList = request.posts.map((p) => this.mapToExportData(p));
    const stream = this.csvGenerator.generatePostsCsv(exportDataList);

    return this.readableToObservable(stream);
  }

  @GrpcMethod('ExportService', 'GetHealth')
  getHealth(): HealthResponse {
    return { healthy: true, active_jobs: 0 };
  }

  /** Конвертує Protobuf PostData у внутрішній PostExportData */
  private mapToExportData(proto: ProtoPostData): PostExportData {
    return {
      title: proto.title,
      content: proto.content,
      authorName: proto.author_name,
      createdAt: new Date(proto.created_at),
    };
  }

  /** Конвертує Node.js Readable stream у RxJS Observable<FileChunk> для gRPC server streaming */
  private readableToObservable(stream: Readable): Observable<FileChunk> {
    const subject = new Subject<FileChunk>();

    stream.on('data', (chunk: Buffer) => {
      subject.next({ data: chunk });
    });

    stream.on('end', () => {
      subject.complete();
    });

    stream.on('error', (error: Error) => {
      this.logger.error({ error: error.message }, 'Stream error during file generation');
      subject.error(error);
    });

    return subject.asObservable();
  }
}
