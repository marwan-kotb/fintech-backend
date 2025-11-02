import { Repository } from 'typeorm';
import { AppLog } from './app-log.entity';
export declare class LoggingService {
    private readonly repo;
    constructor(repo: Repository<AppLog>);
    info(message: string, meta?: any): void;
    warn(message: string, meta?: any): void;
    error(message: string, meta?: any): void;
    private persist;
}
