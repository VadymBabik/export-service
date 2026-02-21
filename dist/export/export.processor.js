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
var ExportProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const nestjs_pino_1 = require("nestjs-pino");
const react_1 = require("react");
const csv_generator_service_1 = require("../csv/csv-generator.service");
const mail_sender_service_1 = require("../mail/mail-sender.service");
const templates_1 = require("../mail/templates");
const pdf_generator_service_1 = require("../pdf/pdf-generator.service");
const constants_1 = require("./constants");
let ExportProcessor = ExportProcessor_1 = class ExportProcessor extends bullmq_1.WorkerHost {
    constructor(pdfGenerator, csvGenerator, mailSender, logger) {
        super();
        this.pdfGenerator = pdfGenerator;
        this.csvGenerator = csvGenerator;
        this.mailSender = mailSender;
        this.logger = logger;
        this.logger.setContext(ExportProcessor_1.name);
    }
    async process(job) {
        this.logger.info({ jobId: job.id, jobName: job.name, userEmail: job.data.userEmail }, 'Processing export job');
        try {
            if (job.name === constants_1.EXPORT_EMAIL_JOB) {
                return await this.processEmailExport(job);
            }
            if (job.name === constants_1.EXPORT_EMAIL_COMBINED_JOB) {
                return await this.processCombinedEmailExport(job);
            }
            if (job.name === constants_1.EXPORT_CSV_EMAIL_JOB) {
                return await this.processCsvEmailExport(job);
            }
            throw new Error(`Unknown job name: ${job.name}`);
        }
        catch (error) {
            this.logger.error({ jobId: job.id, jobName: job.name, error: error.message }, 'Export job processing failed');
            throw error;
        }
    }
    async processEmailExport(job) {
        const { posts, userEmail, userName } = job.data;
        if (posts.length === 0) {
            return { fileCount: 0, completedAt: new Date().toISOString() };
        }
        const attachments = [];
        for (let i = 0; i < posts.length; i++) {
            const exportData = this.mapToExportData(posts[i]);
            const buffer = await this.pdfGenerator.generatePostPdfToBuffer(exportData);
            const filename = this.buildSafeFilename(posts[i].title, i, 'pdf');
            attachments.push({ filename, content: buffer, contentType: 'application/pdf' });
            await job.updateProgress(Math.round(((i + 1) / posts.length) * 80));
        }
        const template = (0, react_1.createElement)(templates_1.PostsExportEmail, {
            name: userName,
            postCount: posts.length,
            format: 'PDF',
        });
        await this.mailSender.send({
            to: userEmail,
            subject: `Your posts export - ${posts.length} PDF files`,
            template,
            attachments,
        });
        await job.updateProgress(100);
        this.logger.info({ jobId: job.id, userEmail, fileCount: posts.length }, 'Email PDF export completed');
        return { fileCount: posts.length, completedAt: new Date().toISOString() };
    }
    async processCombinedEmailExport(job) {
        const { posts, userEmail, userName } = job.data;
        if (posts.length === 0) {
            return { fileCount: 0, completedAt: new Date().toISOString() };
        }
        const exportDataList = posts.map((p) => this.mapToExportData(p));
        await job.updateProgress(30);
        const buffer = await this.pdfGenerator.generateAllPostsPdfToBuffer(exportDataList);
        await job.updateProgress(70);
        const template = (0, react_1.createElement)(templates_1.PostsExportEmail, {
            name: userName,
            postCount: posts.length,
            format: 'PDF',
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
        this.logger.info({ jobId: job.id, userEmail, postCount: posts.length }, 'Combined PDF email export completed');
        return { fileCount: 1, completedAt: new Date().toISOString() };
    }
    async processCsvEmailExport(job) {
        const { posts, userEmail, userName } = job.data;
        if (posts.length === 0) {
            return { fileCount: 0, completedAt: new Date().toISOString() };
        }
        const exportDataList = posts.map((p) => this.mapToExportData(p));
        await job.updateProgress(30);
        const buffer = await this.csvGenerator.generatePostsCsvToBuffer(exportDataList);
        await job.updateProgress(70);
        const template = (0, react_1.createElement)(templates_1.PostsExportEmail, {
            name: userName,
            postCount: posts.length,
            format: 'CSV',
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
        this.logger.info({ jobId: job.id, userEmail, postCount: posts.length }, 'CSV email export completed');
        return { fileCount: 1, completedAt: new Date().toISOString() };
    }
    mapToExportData(proto) {
        return {
            title: proto.title,
            content: proto.content,
            authorName: proto.author_name,
            createdAt: new Date(proto.created_at),
        };
    }
    buildSafeFilename(title, index, extension) {
        const slug = title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .slice(0, 40);
        return `${slug || 'post'}-${index}.${extension}`;
    }
};
exports.ExportProcessor = ExportProcessor;
exports.ExportProcessor = ExportProcessor = ExportProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(constants_1.EXPORT_QUEUE),
    __metadata("design:paramtypes", [pdf_generator_service_1.PdfGeneratorService,
        csv_generator_service_1.CsvGeneratorService,
        mail_sender_service_1.MailSenderService,
        nestjs_pino_1.PinoLogger])
], ExportProcessor);
//# sourceMappingURL=export.processor.js.map