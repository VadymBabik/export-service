import { PinoLogger } from 'nestjs-pino';
import { Observable } from 'rxjs';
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
export declare class ExportGrpcController {
    private readonly pdfGenerator;
    private readonly csvGenerator;
    private readonly logger;
    constructor(pdfGenerator: PdfGeneratorService, csvGenerator: CsvGeneratorService, logger: PinoLogger);
    generateSinglePdf(request: SinglePdfRequest): Observable<FileChunk>;
    generateCombinedPdf(request: CombinedPdfRequest): Observable<FileChunk>;
    generateCsv(request: CsvRequest): Observable<FileChunk>;
    getHealth(): HealthResponse;
    private mapToExportData;
    private readableToObservable;
}
export {};
