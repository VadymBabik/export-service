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
var ExportGrpcController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportGrpcController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const nestjs_pino_1 = require("nestjs-pino");
const rxjs_1 = require("rxjs");
const csv_generator_service_1 = require("../csv/csv-generator.service");
const pdf_generator_service_1 = require("../pdf/pdf-generator.service");
let ExportGrpcController = ExportGrpcController_1 = class ExportGrpcController {
    constructor(pdfGenerator, csvGenerator, logger) {
        this.pdfGenerator = pdfGenerator;
        this.csvGenerator = csvGenerator;
        this.logger = logger;
        this.logger.setContext(ExportGrpcController_1.name);
    }
    generateSinglePdf(request) {
        this.logger.info({ title: request.post.title }, 'gRPC: Generating single PDF');
        const exportData = this.mapToExportData(request.post);
        const stream = this.pdfGenerator.generatePostPdf(exportData);
        return this.readableToObservable(stream);
    }
    generateCombinedPdf(request) {
        this.logger.info({ postCount: request.posts.length }, 'gRPC: Generating combined PDF');
        const exportDataList = request.posts.map((p) => this.mapToExportData(p));
        const stream = this.pdfGenerator.generateAllPostsPdf(exportDataList);
        return this.readableToObservable(stream);
    }
    generateCsv(request) {
        this.logger.info({ postCount: request.posts.length }, 'gRPC: Generating CSV');
        const exportDataList = request.posts.map((p) => this.mapToExportData(p));
        const stream = this.csvGenerator.generatePostsCsv(exportDataList);
        return this.readableToObservable(stream);
    }
    getHealth() {
        return { healthy: true, active_jobs: 0 };
    }
    mapToExportData(proto) {
        return {
            title: proto.title,
            content: proto.content,
            authorName: proto.author_name,
            createdAt: new Date(proto.created_at),
        };
    }
    readableToObservable(stream) {
        const subject = new rxjs_1.Subject();
        stream.on('data', (chunk) => {
            subject.next({ data: chunk });
        });
        stream.on('end', () => {
            subject.complete();
        });
        stream.on('error', (error) => {
            this.logger.error({ error: error.message }, 'Stream error during file generation');
            subject.error(error);
        });
        return subject.asObservable();
    }
};
exports.ExportGrpcController = ExportGrpcController;
__decorate([
    (0, microservices_1.GrpcMethod)('ExportService', 'GenerateSinglePdf'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", rxjs_1.Observable)
], ExportGrpcController.prototype, "generateSinglePdf", null);
__decorate([
    (0, microservices_1.GrpcMethod)('ExportService', 'GenerateCombinedPdf'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", rxjs_1.Observable)
], ExportGrpcController.prototype, "generateCombinedPdf", null);
__decorate([
    (0, microservices_1.GrpcMethod)('ExportService', 'GenerateCsv'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", rxjs_1.Observable)
], ExportGrpcController.prototype, "generateCsv", null);
__decorate([
    (0, microservices_1.GrpcMethod)('ExportService', 'GetHealth'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], ExportGrpcController.prototype, "getHealth", null);
exports.ExportGrpcController = ExportGrpcController = ExportGrpcController_1 = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [pdf_generator_service_1.PdfGeneratorService,
        csv_generator_service_1.CsvGeneratorService,
        nestjs_pino_1.PinoLogger])
], ExportGrpcController);
//# sourceMappingURL=export.grpc.controller.js.map