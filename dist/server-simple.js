"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const http_1 = require("http");
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const server = (0, http_1.createServer)(app);
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.',
    },
});
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
    credentials: true,
}));
app.use((0, compression_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use(limiter);
// Health check
app.get('/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Backend server is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});
// API Routes
app.get('/api/v1/test', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'API is working!',
        data: {
            status: 'active',
            environment: process.env.NODE_ENV,
        },
    });
});
// 404 handler
app.use('*', (_req, res) => {
    res.status(404).json({
        success: false,
        error: {
            message: 'Route not found',
            code: 'ROUTE_NOT_FOUND',
        },
        timestamp: new Date().toISOString(),
    });
});
// Error handler
app.use((error, _req, res, _next) => {
    console.error('Server Error:', error);
    res.status(500).json({
        success: false,
        error: {
            message: 'Internal server error',
        },
        timestamp: new Date().toISOString(),
    });
});
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
server.listen(Number(PORT), HOST, () => {
    console.log(`🚀 Server running on http://${HOST}:${PORT}`);
    console.log(`📚 EduManager Backend API v1.0.0`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`✅ Health check: http://${HOST}:${PORT}/health`);
    console.log(`🔗 API test: http://${HOST}:${PORT}/api/v1/test`);
});
exports.default = app;
