import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import { CsvGeneratorService } from '@/csv/csv-generator.service';
import { MailSenderService } from '@/mail/mail-sender.service';
import { PdfGeneratorService } from '@/pdf/pdf-generator.service';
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
export declare class ExportProcessor extends WorkerHost {
    private readonly pdfGenerator;
    private readonly csvGenerator;
    private readonly mailSender;
    private readonly logger;
    constructor(pdfGenerator: PdfGeneratorService, csvGenerator: CsvGeneratorService, mailSender: MailSenderService, logger: PinoLogger);
    process(job: Job<ExportJobData>): Promise<ExportJobResult>;
    private processEmailExport;
    private processCombinedEmailExport;
    private processCsvEmailExport;
    private mapToExportData;
    private buildSafeFilename;
}
export {};
