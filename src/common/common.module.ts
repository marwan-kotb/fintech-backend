import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppLog } from './app-log.entity';
import { LoggingService } from './logging.service';

@Module({
  imports: [TypeOrmModule.forFeature([AppLog])],
  providers: [LoggingService],
  exports: [LoggingService],
})
export class CommonModule {}
