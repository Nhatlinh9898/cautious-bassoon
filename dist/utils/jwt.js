"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTokenExpired = exports.decodeToken = exports.verifyRefreshToken = exports.verifyToken = exports.generateRefreshToken = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const logger_1 = require("@/utils/logger");
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
const generateToken = (userId, email, role, schoolId) => {
    try {
        const payload = {
            userId,
            email,
            role,
            schoolId,
        };
        return jsonwebtoken_1.default.sign(payload, JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
            issuer: 'edumanager',
            audience: 'edumanager-users',
        });
    }
    catch (error) {
        logger_1.logger.error('Error generating JWT token:', error);
        throw new Error('Failed to generate token');
    }
};
exports.generateToken = generateToken;
const generateRefreshToken = (userId) => {
    try {
        const payload = { userId };
        return jsonwebtoken_1.default.sign(payload, JWT_REFRESH_SECRET, {
            expiresIn: JWT_REFRESH_EXPIRES_IN,
            issuer: 'edumanager',
            audience: 'edumanager-refresh',
        });
    }
    catch (error) {
        logger_1.logger.error('Error generating refresh token:', error);
        throw new Error('Failed to generate refresh token');
    }
};
exports.generateRefreshToken = generateRefreshToken;
const verifyToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET, {
            issuer: 'edumanager',
            audience: 'edumanager-users',
        });
        return decoded;
    }
    catch (error) {
        logger_1.logger.error('Error verifying JWT token:', error);
        throw new Error('Invalid token');
    }
};
exports.verifyToken = verifyToken;
const verifyRefreshToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_REFRESH_SECRET, {
            issuer: 'edumanager',
            audience: 'edumanager-refresh',
        });
        return decoded;
    }
    catch (error) {
        logger_1.logger.error('Error verifying refresh token:', error);
        throw new Error('Invalid refresh token');
    }
};
exports.verifyRefreshToken = verifyRefreshToken;
const decodeToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.decode(token);
        return decoded;
    }
    catch (error) {
        logger_1.logger.error('Error decoding JWT token:', error);
        return null;
    }
};
exports.decodeToken = decodeToken;
const isTokenExpired = (token) => {
    try {
        const decoded = (0, exports.decodeToken)(token);
        if (!decoded || !decoded.exp) {
            return true;
        }
        const currentTime = Math.floor(Date.now() / 1000);
        return decoded.exp < currentTime;
    }
    catch (error) {
        logger_1.logger.error('Error checking token expiration:', error);
        return true;
    }
};
exports.isTokenExpired = isTokenExpired;
//# sourceMappingURL=jwt.js.map