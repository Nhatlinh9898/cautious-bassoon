import { RedisClientType } from 'redis';
export declare function connectRedis(): Promise<void>;
export declare function disconnectRedis(): Promise<void>;
export declare function getRedisClient(): RedisClientType;
export declare class RedisService {
    private client;
    constructor();
    set(key: string, value: string, expireInSeconds?: number): Promise<void>;
    get(key: string): Promise<string | null>;
    del(key: string): Promise<number>;
    exists(key: string): Promise<boolean>;
    hSet(key: string, field: string, value: string): Promise<number>;
    hGet(key: string, field: string): Promise<string | undefined>;
    hGetAll(key: string): Promise<Record<string, string>>;
    hDel(key: string, field: string): Promise<number>;
    sAdd(key: string, member: string): Promise<number>;
    sMembers(key: string): Promise<string[]>;
    sRem(key: string, member: string): Promise<number>;
    lPush(key: string, element: string): Promise<number>;
    rPop(key: string): Promise<string | null>;
    lLen(key: string): Promise<number>;
    incr(key: string): Promise<number>;
    incrBy(key: string, increment: number): Promise<number>;
    setJSON(key: string, value: any, expireInSeconds?: number): Promise<void>;
    getJSON<T>(key: string): Promise<T | null>;
}
export declare const redisService: RedisService;
export default redisService;
//# sourceMappingURL=redis.d.ts.map