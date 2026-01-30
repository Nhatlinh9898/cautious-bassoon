"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const dotenv_1 = __importDefault(require("dotenv"));
const errorHandler_1 = require("@/middleware/errorHandler");
const notFoundHandler_1 = require("@/middleware/notFoundHandler");
const logger_1 = require("@/utils/logger");
const database_1 = require("@/config/database");
const redis_1 = require("@/config/redis");
const auth_1 = __importDefault(require("@/routes/auth"));
const users_1 = __importDefault(require("@/routes/users"));
const schools_1 = __importDefault(require("@/routes/schools"));
const placeholder_1 = require("@/routes/placeholder");
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.app = app;
const server = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
        methods: ['GET', 'POST'],
        credentials: true,
    },
});
exports.io = io;
app.use((0, helmet_1.default)({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use((0, compression_1.default)());
app.use((0, morgan_1.default)('combined', { stream: { write: (message) => logger_1.logger.info(message.trim()) } }));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
const limiter = (0, express_rate_limit_1.default)({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '3600000'),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1000'),
    message: {
        error: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV,
    });
});
app.get('/ready', (req, res) => {
    res.status(200).json({
        status: 'READY',
        timestamp: new Date().toISOString(),
        services: {
            database: 'connected',
            redis: 'connected',
        },
    });
});
app.use('/api/v1/auth', auth_1.default);
app.use('/api/v1/users', users_1.default);
app.use('/api/v1/schools', schools_1.default);
app.use('/api/v1/classes', placeholder_1.classes);
app.use('/api/v1/students', placeholder_1.students);
app.use('/api/v1/subjects', placeholder_1.subjects);
app.use('/api/v1/schedules', placeholder_1.schedules);
app.use('/api/v1/lms', placeholder_1.lms);
app.use('/api/v1/exams', placeholder_1.exams);
app.use('/api/v1/grades', placeholder_1.grades);
app.use('/api/v1/attendance', placeholder_1.attendance);
app.use('/api/v1/finance', placeholder_1.finance);
app.use('/api/v1/messages', placeholder_1.messages);
app.use('/api/v1/notifications', placeholder_1.notifications);
app.use('/api/v1/ai', placeholder_1.ai);
io.on('connection', (socket) => {
    logger_1.logger.info(`Client connected: ${socket.id}`);
    socket.on('join-user-room', (userId) => {
        socket.join(`user-${userId}`);
        logger_1.logger.info(`User ${userId} joined their room`);
    });
    socket.on('send-notification', (data) => {
        const { userId, notification } = data;
        io.to(`user-${userId}`).emit('notification', notification);
    });
    socket.on('send-message', (data) => {
        const { receiverId, message } = data;
        io.to(`user-${receiverId}`).emit('new-message', message);
    });
    socket.on('attendance-update', (data) => {
        socket.broadcast.emit('attendance-changed', data);
    });
    socket.on('grade-update', (data) => {
        const { studentId, grade } = data;
        io.to(`user-${studentId}`).emit('new-grade', grade);
    });
    socket.on('disconnect', () => {
        logger_1.logger.info(`Client disconnected: ${socket.id}`);
    });
});
app.use(notFoundHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
async function startServer() {
    try {
        await (0, database_1.connectDatabase)();
        logger_1.logger.info('Database connected successfully');
        await (0, redis_1.connectRedis)();
        logger_1.logger.info('Redis connected successfully');
        server.listen(Number(PORT), HOST, () => {
            logger_1.logger.info(`🚀 Server running on http://${HOST}:${PORT}`);
            logger_1.logger.info(`📚 EduManager Backend API v1.0.0`);
            logger_1.logger.info(`🌍 Environment: ${process.env.NODE_ENV}`);
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
}
process.on('SIGTERM', () => {
    logger_1.logger.info('SIGTERM received, shutting down gracefully');
    server.close(() => {
        logger_1.logger.info('Process terminated');
        process.exit(0);
    });
});
process.on('SIGINT', () => {
    logger_1.logger.info('SIGINT received, shutting down gracefully');
    server.close(() => {
        logger_1.logger.info('Process terminated');
        process.exit(0);
    });
});
process.on('uncaughtException', (error) => {
    logger_1.logger.error('Uncaught Exception:', error);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    logger_1.logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
startServer();
//# sourceMappingURL=index.js.map