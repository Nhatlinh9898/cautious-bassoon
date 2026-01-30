export interface JWTPayload {
    userId: number;
    email: string;
    role: string;
    schoolId: number;
    iat?: number;
    exp?: number;
}
export declare const generateToken: (userId: number, email: string, role: string, schoolId: number) => string;
export declare const generateRefreshToken: (userId: number) => string;
export declare const verifyToken: (token: string) => JWTPayload;
export declare const verifyRefreshToken: (token: string) => {
    userId: number;
};
export declare const decodeToken: (token: string) => JWTPayload | null;
export declare const isTokenExpired: (token: string) => boolean;
//# sourceMappingURL=jwt.d.ts.map