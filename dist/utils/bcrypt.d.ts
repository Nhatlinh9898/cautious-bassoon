export declare const hash: (password: string, saltRounds?: number) => Promise<string>;
export declare const compare: (password: string, hashedPassword: string) => Promise<boolean>;
export declare const generateSalt: (saltRounds?: number) => Promise<string>;
declare const _default: {
    hash: (password: string, saltRounds?: number) => Promise<string>;
    compare: (password: string, hashedPassword: string) => Promise<boolean>;
    generateSalt: (saltRounds?: number) => Promise<string>;
};
export default _default;
//# sourceMappingURL=bcrypt.d.ts.map