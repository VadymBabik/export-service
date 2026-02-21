import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { CsvModule } from '@/csv/csv.module';
import { MailModule } from '@/mail/mail.module';
import { PdfModule } from '@/pdf/pdf.module';

import { EXPORT_QUEUE } from './constants';
import { ExportGrpcController } from './export.grpc.controller';
import { ExportProcessor } from './export.processor';

@Module({
  imports: [
    PdfModule,
    CsvModule,
    MailModule,
    BullModule.registerQueue({ name: EXPORT_QUEUE }),
  ],
  controllers: [ExportGrpcController],
  providers: [ExportProcessor],
})
export class ExportModule {}
