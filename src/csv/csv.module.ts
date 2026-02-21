import { Module } from '@nestjs/common';

import { CsvGeneratorService } from './csv-generator.service';

@Module({
  providers: [CsvGeneratorService],
  exports: [CsvGeneratorService],
})
export class CsvModule {}
