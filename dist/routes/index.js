"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errorHandler_1 = require("@/middleware/errorHandler");
const createPlaceholderRoute = (routeName) => {
    const router = (0, express_1.Router)();
    router.get('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
        res.status(200).json({
            success: true,
            data: [],
            message: `${routeName} retrieved successfully`,
        });
    }));
    return router;
};
exports.default = createPlaceholderRoute;
//# sourceMappingURL=index.js.map