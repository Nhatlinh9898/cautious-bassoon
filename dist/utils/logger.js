"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.logSecurity = exports.logUserAction = exports.logPerformance = exports.logError = exports.logRequest = void 0;
const winston_1 = __importDefault(require("winston"));
const path_1 = __importDefault(require("path"));
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};
const colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'white',
};
winston_1.default.addColors(colors);
const level = () => {
    const env = process.env.NODE_ENV || 'development';
    const isDevelopment = env === 'development';
    return isDevelopment ? 'debug' : 'warn';
};
const format = winston_1.default.format.combine(winston_1.default.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }), winston_1.default.format.colorize({ all: true }), winston_1.default.format.printf((info) => `${info.timestamp} ${info.level}: ${info.message}`));
const transports = [
    new winston_1.default.transports.Console({
        format: winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.simple())
    }),
    new winston_1.default.transports.File({
        filename: path_1.default.join(process.cwd(), 'logs', 'error.log'),
        level: 'error',
        format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json())
    }),
    new winston_1.default.transports.File({
        filename: path_1.default.join(process.cwd(), 'logs', 'combined.log'),
        format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json())
    }),
];
const logger = winston_1.default.createLogger({
    level: level(),
    levels,
    format,
    transports,
    exitOnError: false,
});
exports.logger = logger;
const fs_1 = __importDefault(require("fs"));
const logsDir = path_1.default.join(process.cwd(), 'logs');
if (!fs_1.default.existsSync(logsDir)) {
    fs_1.default.mkdirSync(logsDir, { recursive: true });
}
const logRequest = (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        const { method, url, ip } = req;
        const { statusCode } = res;
        logger.http(`${method} ${url} - ${statusCode} - ${duration}ms - ${ip}`);
    });
    next();
};
exports.logRequest = logRequest;
const logError = (error, req) => {
    const { method, url, ip } = req || {};
    const errorMessage = `${error.message}\n${error.stack}`;
    if (req) {
        logger.error(`${method} ${url} - ${ip} - ${errorMessage}`);
    }
    else {
        logger.error(errorMessage);
    }
};
exports.logError = logError;
const logPerformance = (operation, duration, metadata) => {
    const message = `${operation} completed in ${duration}ms`;
    if (metadata) {
        logger.debug(`${message} - ${JSON.stringify(metadata)}`);
    }
    else {
        logger.debug(message);
    }
};
exports.logPerformance = logPerformance;
const logUserAction = (userId, action, resource, metadata) => {
    const message = `User ${userId} performed ${action} on ${resource}`;
    if (metadata) {
        logger.info(`${message} - ${JSON.stringify(metadata)}`);
    }
    else {
        logger.info(message);
    }
};
exports.logUserAction = logUserAction;
const logSecurity = (event, details, severity = 'warn') => {
    const message = `Security Event: ${event} - ${JSON.stringify(details)}`;
    if (severity === 'error') {
        logger.error(message);
    }
    else {
        logger.warn(message);
    }
};
exports.logSecurity = logSecurity;
exports.default = logger;
//# sourceMappingURL=logger.js.map