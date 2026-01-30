"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSalt = exports.compare = exports.hash = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const logger_1 = require("@/utils/logger");
const hash = async (password, saltRounds = 12) => {
    try {
        const salt = await bcryptjs_1.default.genSalt(saltRounds);
        const hashedPassword = await bcryptjs_1.default.hash(password, salt);
        return hashedPassword;
    }
    catch (error) {
        logger_1.logger.error('Error hashing password:', error);
        throw new Error('Failed to hash password');
    }
};
exports.hash = hash;
const compare = async (password, hashedPassword) => {
    try {
        const isMatch = await bcryptjs_1.default.compare(password, hashedPassword);
        return isMatch;
    }
    catch (error) {
        logger_1.logger.error('Error comparing passwords:', error);
        throw new Error('Failed to compare passwords');
    }
};
exports.compare = compare;
const generateSalt = async (saltRounds = 12) => {
    try {
        const salt = await bcryptjs_1.default.genSalt(saltRounds);
        return salt;
    }
    catch (error) {
        logger_1.logger.error('Error generating salt:', error);
        throw new Error('Failed to generate salt');
    }
};
exports.generateSalt = generateSalt;
exports.default = { hash: exports.hash, compare: exports.compare, generateSalt: exports.generateSalt };
//# sourceMappingURL=bcrypt.js.map