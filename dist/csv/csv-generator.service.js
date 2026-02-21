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
var CsvGeneratorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CsvGeneratorService = void 0;
const common_1 = require("@nestjs/common");
const format_1 = require("@fast-csv/format");
const nestjs_pino_1 = require("nestjs-pino");
let CsvGeneratorService = CsvGeneratorService_1 = class CsvGeneratorService {
    constructor(logger) {
        this.logger = logger;
        this.logger.setContext(CsvGeneratorService_1.name);
    }
    generatePostsCsv(posts) {
        this.logger.info({ postCount: posts.length }, 'Generating CSV stream for posts');
        const csvStream = (0, format_1.format)({
            headers: ['Title', 'Content', 'Author', 'Created At'],
            writeBOM: true,
        });
        for (const post of posts) {
            csvStream.write([post.title, post.content, post.authorName, this.formatDate(post.createdAt)]);
        }
        csvStream.end();
        return csvStream;
    }
    generatePostsCsvToBuffer(posts) {
        this.logger.info({ postCount: posts.length }, 'Generating CSV buffer for posts');
        return new Promise((resolve, reject) => {
            const chunks = [];
            const csvStream = (0, format_1.format)({
                headers: ['Title', 'Content', 'Author', 'Created At'],
                writeBOM: true,
            });
            csvStream.on('data', (chunk) => chunks.push(chunk));
            csvStream.on('end', () => resolve(Buffer.concat(chunks)));
            csvStream.on('error', (error) => reject(error));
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
exports.CsvGeneratorService = CsvGeneratorService;
exports.CsvGeneratorService = CsvGeneratorService = CsvGeneratorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_pino_1.PinoLogger])
], CsvGeneratorService);
//# sourceMappingURL=csv-generator.service.js.map