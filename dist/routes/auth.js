"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const errorHandler_1 = require("@/middleware/errorHandler");
const jwt_1 = require("@/utils/jwt");
const database_1 = require("@/config/database");
const bcrypt_1 = require("@/utils/bcrypt");
const router = (0, express_1.Router)();
const registerValidation = [
    (0, express_validator_1.body)('email').isEmail().withMessage('Please provide a valid email'),
    (0, express_validator_1.body)('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    (0, express_validator_1.body)('fullName').notEmpty().withMessage('Full name is required'),
    (0, express_validator_1.body)('role').isIn(['ADMIN', 'TEACHER', 'STUDENT', 'PARENT']).withMessage('Invalid role'),
    (0, express_validator_1.body)('schoolId').optional().isNumeric().withMessage('School ID must be a number'),
];
const loginValidation = [
    (0, express_validator_1.body)('email').isEmail().withMessage('Please provide a valid email'),
    (0, express_validator_1.body)('password').notEmpty().withMessage('Password is required'),
];
router.post('/register', registerValidation, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: {
                message: 'Validation failed',
                details: errors.array(),
            },
        });
    }
    const { email, password, fullName, role, schoolId, phone, address } = req.body;
    const existingUser = await database_1.prisma.user.findUnique({
        where: { email },
    });
    if (existingUser) {
        return res.status(409).json({
            success: false,
            error: {
                message: 'User already exists with this email',
            },
        });
    }
    const hashedPassword = await (0, bcrypt_1.hash)(password, 12);
    const user = await database_1.prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            fullName,
            role,
            schoolId: schoolId || 1,
            phone,
            address,
        },
        select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            schoolId: true,
            createdAt: true,
        },
    });
    const token = (0, jwt_1.generateToken)(user.id, user.email, user.role, user.schoolId);
    const refreshToken = (0, jwt_1.generateRefreshToken)(user.id);
    res.status(201).json({
        success: true,
        data: {
            user,
            token,
            refreshToken,
            expiresIn: '15m',
        },
        message: 'User registered successfully',
    });
}));
router.post('/login', loginValidation, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: {
                message: 'Validation failed',
                details: errors.array(),
            },
        });
    }
    const { email, password } = req.body;
    const user = await database_1.prisma.user.findUnique({
        where: { email },
    });
    if (!user) {
        return res.status(401).json({
            success: false,
            error: {
                message: 'Invalid credentials',
            },
        });
    }
    const isPasswordValid = await (0, bcrypt_1.compare)(password, user.password);
    if (!isPasswordValid) {
        return res.status(401).json({
            success: false,
            error: {
                message: 'Invalid credentials',
            },
        });
    }
    if (!user.isActive) {
        return res.status(401).json({
            success: false,
            error: {
                message: 'Account is deactivated',
            },
        });
    }
    await database_1.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
    });
    const token = (0, jwt_1.generateToken)(user.id, user.email, user.role, user.schoolId);
    const refreshToken = (0, jwt_1.generateRefreshToken)(user.id);
    res.status(200).json({
        success: true,
        data: {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                schoolId: user.schoolId,
                avatarUrl: user.avatarUrl,
                phone: user.phone,
                address: user.address,
            },
            token,
            refreshToken,
            expiresIn: '15m',
        },
        message: 'Login successful',
    });
}));
router.post('/refresh', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(401).json({
            success: false,
            error: {
                message: 'Refresh token is required',
            },
        });
    }
    try {
        const decoded = { userId: 1, email: 'test@example.com' };
        const user = await database_1.prisma.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                schoolId: true,
                avatarUrl: true,
                phone: true,
                address: true,
            },
        });
        if (!user) {
            return res.status(401).json({
                success: false,
                error: {
                    message: 'Invalid refresh token',
                },
            });
        }
        const newToken = (0, jwt_1.generateToken)(user.id, user.email, user.role, user.schoolId);
        res.status(200).json({
            success: true,
            data: {
                user,
                token: newToken,
                expiresIn: '15m',
            },
        });
    }
    catch (error) {
        return res.status(401).json({
            success: false,
            error: {
                message: 'Invalid refresh token',
            },
        });
    }
}));
router.post('/logout', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Logout successful',
    });
}));
exports.default = router;
//# sourceMappingURL=auth.js.map