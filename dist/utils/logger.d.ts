import winston from 'winston';
declare const logger: winston.Logger;
export declare const logRequest: (req: any, res: any, next: any) => void;
export declare const logError: (error: Error, req?: any) => void;
export declare const logPerformance: (operation: string, duration: number, metadata?: any) => void;
export declare const logUserAction: (userId: number, action: string, resource: string, metadata?: any) => void;
export declare const logSecurity: (event: string, details: any, severity?: "warn" | "error") => void;
export { logger };
export default logger;
//# sourceMappingURL=logger.d.ts.map