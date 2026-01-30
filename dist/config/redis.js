"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisService = exports.RedisService = void 0;
exports.connectRedis = connectRedis;
exports.disconnectRedis = disconnectRedis;
exports.getRedisClient = getRedisClient;
const redis_1 = require("redis");
const logger_1 = require("@/utils/logger");
let redisClient;
async function connectRedis() {
    try {
        redisClient = (0, redis_1.createClient)({
            url: process.env.REDIS_URL || 'redis://localhost:6379',
            socket: {
                connectTimeout: 5000,
                lazyConnect: true,
            },
        });
        redisClient.on('error', (err) => {
            logger_1.logger.error('Redis Client Error:', err);
        });
        redisClient.on('connect', () => {
            logger_1.logger.info('✅ Redis Client Connected');
        });
        redisClient.on('ready', () => {
            logger_1.logger.info('✅ Redis Client Ready');
        });
        redisClient.on('end', () => {
            logger_1.logger.info('✅ Redis Client Disconnected');
        });
        await redisClient.connect();
        logger_1.logger.info('✅ Redis connected successfully');
        await redisClient.ping();
        logger_1.logger.info('✅ Redis connection verified');
    }
    catch (error) {
        logger_1.logger.error('❌ Redis connection failed:', error);
        throw error;
    }
}
async function disconnectRedis() {
    try {
        if (redisClient) {
            await redisClient.quit();
            logger_1.logger.info('✅ Redis disconnected successfully');
        }
    }
    catch (error) {
        logger_1.logger.error('❌ Redis disconnection failed:', error);
        throw error;
    }
}
function getRedisClient() {
    if (!redisClient) {
        throw new Error('Redis client not initialized. Call connectRedis() first.');
    }
    return redisClient;
}
class RedisService {
    client;
    constructor() {
        this.client = getRedisClient();
    }
    async set(key, value, expireInSeconds) {
        if (expireInSeconds) {
            await this.client.setEx(key, expireInSeconds, value);
        }
        else {
            await this.client.set(key, value);
        }
    }
    async get(key) {
        return await this.client.get(key);
    }
    async del(key) {
        return await this.client.del(key);
    }
    async exists(key) {
        return (await this.client.exists(key)) === 1;
    }
    async hSet(key, field, value) {
        return await this.client.hSet(key, field, value);
    }
    async hGet(key, field) {
        return await this.client.hGet(key, field);
    }
    async hGetAll(key) {
        return await this.client.hGetAll(key);
    }
    async hDel(key, field) {
        return await this.client.hDel(key, field);
    }
    async sAdd(key, member) {
        return await this.client.sAdd(key, member);
    }
    async sMembers(key) {
        return await this.client.sMembers(key);
    }
    async sRem(key, member) {
        return await this.client.sRem(key, member);
    }
    async lPush(key, element) {
        return await this.client.lPush(key, element);
    }
    async rPop(key) {
        return await this.client.rPop(key);
    }
    async lLen(key) {
        return await this.client.lLen(key);
    }
    async incr(key) {
        return await this.client.incr(key);
    }
    async incrBy(key, increment) {
        return await this.client.incrBy(key, increment);
    }
    async setJSON(key, value, expireInSeconds) {
        const jsonString = JSON.stringify(value);
        await this.set(key, jsonString, expireInSeconds);
    }
    async getJSON(key) {
        const value = await this.get(key);
        if (!value)
            return null;
        try {
            return JSON.parse(value);
        }
        catch (error) {
            logger_1.logger.error(`Failed to parse JSON for key ${key}:`, error);
            return null;
        }
    }
}
exports.RedisService = RedisService;
exports.redisService = new RedisService();
exports.default = exports.redisService;
//# sourceMappingURL=redis.js.map