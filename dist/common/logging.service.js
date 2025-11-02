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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingService = void 0;
const pino_1 = __importDefault(require("pino"));
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const app_log_entity_1 = require("./app-log.entity");
const logger = (0, pino_1.default)({ level: process.env.LOG_LEVEL || 'info' });
let LoggingService = class LoggingService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    info(message, meta) {
        logger.info(meta, message);
        this.persist('info', message, meta);
    }
    warn(message, meta) {
        logger.warn(meta, message);
        this.persist('warn', message, meta);
    }
    error(message, meta) {
        logger.error(meta, message);
        this.persist('error', message, meta);
    }
    async persist(level, message, meta) {
        try {
            await this.repo.save({ level, message, meta, createdAt: new Date() });
        }
        catch (e) {
            logger.error({ err: e }, 'Failed to persist log to DB');
        }
    }
};
exports.LoggingService = LoggingService;
exports.LoggingService = LoggingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(app_log_entity_1.AppLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], LoggingService);
//# sourceMappingURL=logging.service.js.map