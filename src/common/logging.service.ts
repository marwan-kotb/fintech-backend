import pino from 'pino';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppLog } from './app-log.entity';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

@Injectable()
export class LoggingService {
  constructor(@InjectRepository(AppLog) private readonly repo: Repository<AppLog>) {}

  info(message: string, meta?: any) {
    logger.info(meta, message);
    this.persist('info', message, meta);
  }

  warn(message: string, meta?: any) {
    logger.warn(meta, message);
    this.persist('warn', message, meta);
  }

  error(message: string, meta?: any) {
    logger.error(meta, message);
    this.persist('error', message, meta);
  }

  private async persist(level: string, message: string, meta?: any) {
    try {
      await this.repo.save({ level, message, meta, createdAt: new Date() } as any);
    } catch (e) {
      // if DB persistence fails, swallow to not affect main flow
      logger.error({ err: e }, 'Failed to persist log to DB');
    }
  }
}
