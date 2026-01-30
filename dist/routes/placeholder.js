"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ai = exports.notifications = exports.messages = exports.finance = exports.attendance = exports.grades = exports.exams = exports.lms = exports.schedules = exports.subjects = exports.students = exports.classes = void 0;
const express_1 = require("express");
const errorHandler_1 = require("@/middleware/errorHandler");
const createRoute = () => {
    const router = (0, express_1.Router)();
    router.get('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
        res.status(200).json({
            success: true,
            data: [],
            message: 'Data retrieved successfully',
        });
    }));
    return router;
};
exports.classes = createRoute();
exports.students = createRoute();
exports.subjects = createRoute();
exports.schedules = createRoute();
exports.lms = createRoute();
exports.exams = createRoute();
exports.grades = createRoute();
exports.attendance = createRoute();
exports.finance = createRoute();
exports.messages = createRoute();
exports.notifications = createRoute();
exports.ai = createRoute();
//# sourceMappingURL=placeholder.js.map