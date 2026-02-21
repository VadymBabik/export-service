"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportModule = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const csv_module_1 = require("../csv/csv.module");
const mail_module_1 = require("../mail/mail.module");
const pdf_module_1 = require("../pdf/pdf.module");
const constants_1 = require("./constants");
const export_grpc_controller_1 = require("./export.grpc.controller");
const export_processor_1 = require("./export.processor");
let ExportModule = class ExportModule {
};
exports.ExportModule = ExportModule;
exports.ExportModule = ExportModule = __decorate([
    (0, common_1.Module)({
        imports: [
            pdf_module_1.PdfModule,
            csv_module_1.CsvModule,
            mail_module_1.MailModule,
            bullmq_1.BullModule.registerQueue({ name: constants_1.EXPORT_QUEUE }),
        ],
        controllers: [export_grpc_controller_1.ExportGrpcController],
        providers: [export_processor_1.ExportProcessor],
    })
], ExportModule);
//# sourceMappingURL=export.module.js.map