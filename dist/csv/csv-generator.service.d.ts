import { Readable } from 'stream';
import { PinoLogger } from 'nestjs-pino';
import type { PostExportData } from '@/common/interfaces';
export declare class CsvGeneratorService {
    private readonly logger;
    constructor(logger: PinoLogger);
    generatePostsCsv(posts: PostExportData[]): Readable;
    generatePostsCsvToBuffer(posts: PostExportData[]): Promise<Buffer>;
    private formatDate;
}
