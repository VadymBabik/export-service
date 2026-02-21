import { Readable } from 'stream';
import { PinoLogger } from 'nestjs-pino';
import type { PostExportData } from '@/common/interfaces';
export declare class PdfGeneratorService {
    private readonly logger;
    private static readonly PAGE_MARGIN;
    private static readonly TITLE_FONT_SIZE;
    private static readonly META_FONT_SIZE;
    private static readonly CONTENT_FONT_SIZE;
    private static readonly LINE_GAP;
    constructor(logger: PinoLogger);
    generatePostPdf(post: PostExportData): Readable;
    generateAllPostsPdf(posts: PostExportData[]): Readable;
    generateAllPostsPdfToBuffer(posts: PostExportData[]): Promise<Buffer>;
    generatePostPdfToBuffer(post: PostExportData): Promise<Buffer>;
    private buildCombinedDocument;
    private renderCoverPage;
    private renderHeader;
    private renderContent;
    private renderFooter;
    private formatDate;
}
