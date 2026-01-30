"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
exports.connectDatabase = connectDatabase;
exports.disconnectDatabase = disconnectDatabase;
const client_1 = require("@prisma/client");
const logger_1 = require("@/utils/logger");
const prisma = globalThis.__prisma || new client_1.PrismaClient({
    log: [
        {
            emit: 'event',
            level: 'query',
        },
        {
            emit: 'event',
            level: 'error',
        },
        {
            emit: 'event',
            level: 'info',
        },
    ],
});
exports.prisma = prisma;
if (process.env.NODE_ENV === 'development') {
    globalThis.__prisma = prisma;
}
prisma.$on('query', (e) => {
    if (process.env.NODE_ENV === 'development') {
        logger_1.logger.debug(`Query: ${e.query}`);
        logger_1.logger.debug(`Params: ${e.params}`);
        logger_1.logger.debug(`Duration: ${e.duration}ms`);
    }
});
prisma.$on('error', (e) => {
    logger_1.logger.error('Prisma Error:', e);
});
prisma.$on('info', (e) => {
    logger_1.logger.info('Prisma Info:', e.message);
});
async function connectDatabase() {
    try {
        await prisma.$connect();
        logger_1.logger.info('✅ Database connected successfully');
        await prisma.$queryRaw `SELECT 1`;
        logger_1.logger.info('✅ Database connection verified');
    }
    catch (error) {
        logger_1.logger.error('❌ Database connection failed:', error);
        throw error;
    }
}
async function disconnectDatabase() {
    try {
        await prisma.$disconnect();
        logger_1.logger.info('✅ Database disconnected successfully');
    }
    catch (error) {
        logger_1.logger.error('❌ Database disconnection failed:', error);
        throw error;
    }
}
exports.default = prisma;
//# sourceMappingURL=database.js.map