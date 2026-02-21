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
var PdfGeneratorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfGeneratorService = void 0;
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const PDFDocument = require("pdfkit");
let PdfGeneratorService = PdfGeneratorService_1 = class PdfGeneratorService {
    constructor(logger) {
        this.logger = logger;
        this.logger.setContext(PdfGeneratorService_1.name);
    }
    generatePostPdf(post) {
        this.logger.info({ title: post.title }, 'Generating PDF for post');
        const doc = new PDFDocument({
            size: 'A4',
            margins: {
                top: PdfGeneratorService_1.PAGE_MARGIN,
                bottom: PdfGeneratorService_1.PAGE_MARGIN,
                left: PdfGeneratorService_1.PAGE_MARGIN,
                right: PdfGeneratorService_1.PAGE_MARGIN,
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
        return doc;
    }
    generateAllPostsPdf(posts) {
        this.logger.info({ postCount: posts.length }, 'Generating combined PDF stream for all posts');
        const doc = this.buildCombinedDocument(posts);
        doc.end();
        return doc;
    }
    generateAllPostsPdfToBuffer(posts) {
        this.logger.info({ postCount: posts.length }, 'Generating combined PDF buffer for all posts');
        return new Promise((resolve, reject) => {
            const chunks = [];
            const doc = this.buildCombinedDocument(posts);
            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', (error) => reject(error));
            doc.end();
        });
    }
    generatePostPdfToBuffer(post) {
        return new Promise((resolve, reject) => {
            const chunks = [];
            const doc = new PDFDocument({
                size: 'A4',
                margins: {
                    top: PdfGeneratorService_1.PAGE_MARGIN,
                    bottom: PdfGeneratorService_1.PAGE_MARGIN,
                    left: PdfGeneratorService_1.PAGE_MARGIN,
                    right: PdfGeneratorService_1.PAGE_MARGIN,
                },
                info: {
                    Title: post.title,
                    Author: post.authorName,
                },
            });
            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', (error) => reject(error));
            this.renderHeader(doc, post);
            this.renderContent(doc, post.content);
            this.renderFooter(doc);
            doc.end();
        });
    }
    buildCombinedDocument(posts) {
        const doc = new PDFDocument({
            size: 'A4',
            bufferPages: true,
            margins: {
                top: PdfGeneratorService_1.PAGE_MARGIN,
                bottom: PdfGeneratorService_1.PAGE_MARGIN,
                left: PdfGeneratorService_1.PAGE_MARGIN,
                right: PdfGeneratorService_1.PAGE_MARGIN,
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
    renderCoverPage(doc, postCount) {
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
    renderHeader(doc, post) {
        doc
            .font('Helvetica-Bold')
            .fontSize(PdfGeneratorService_1.TITLE_FONT_SIZE)
            .text(post.title, { lineGap: PdfGeneratorService_1.LINE_GAP });
        doc.moveDown(0.5);
        const lineY = doc.y;
        doc
            .strokeColor('#cccccc')
            .lineWidth(1)
            .moveTo(PdfGeneratorService_1.PAGE_MARGIN, lineY)
            .lineTo(doc.page.width - PdfGeneratorService_1.PAGE_MARGIN, lineY)
            .stroke();
        doc.moveDown(0.5);
        const formattedDate = this.formatDate(post.createdAt);
        doc
            .font('Helvetica')
            .fontSize(PdfGeneratorService_1.META_FONT_SIZE)
            .fillColor('#666666')
            .text(`Author: ${post.authorName}`, { continued: true })
            .text(`    |    Created: ${formattedDate}`, { align: 'left' });
        doc.moveDown(1.5);
        doc.fillColor('#000000');
    }
    renderContent(doc, content) {
        doc.font('Helvetica').fontSize(PdfGeneratorService_1.CONTENT_FONT_SIZE).text(content, {
            lineGap: PdfGeneratorService_1.LINE_GAP,
            align: 'left',
        });
    }
    renderFooter(doc) {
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
    formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    }
};
exports.PdfGeneratorService = PdfGeneratorService;
PdfGeneratorService.PAGE_MARGIN = 50;
PdfGeneratorService.TITLE_FONT_SIZE = 24;
PdfGeneratorService.META_FONT_SIZE = 11;
PdfGeneratorService.CONTENT_FONT_SIZE = 12;
PdfGeneratorService.LINE_GAP = 6;
exports.PdfGeneratorService = PdfGeneratorService = PdfGeneratorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_pino_1.PinoLogger])
], PdfGeneratorService);
//# sourceMappingURL=pdf-generator.service.js.map