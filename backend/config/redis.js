import Redis from 'ioredis';
import { promisify } from 'util';

// Create Redis client
const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
    }
});

// Handle Redis events
redis.on('connect', () => {
    console.log('Redis client connected');
});

redis.on('error', (error) => {
    console.error('Redis client error:', error);
});

// Cache middleware
export const cache = (duration) => {
    return async (req, res, next) => {
        if (req.method !== 'GET') {
            return next();
        }

        const key = `cache:${req.originalUrl || req.url}`;

        try {
            const cachedResponse = await redis.get(key);

            if (cachedResponse) {
                const data = JSON.parse(cachedResponse);
                return res.json(data);
            }

            // Override res.json to cache the response
            const originalJson = res.json;
            res.json = function(body) {
                redis.setex(key, duration, JSON.stringify(body))
                    .catch(err => console.error('Redis cache error:', err));
                return originalJson.call(this, body);
            };

            next();
        } catch (error) {
            console.error('Redis cache middleware error:', error);
            next();
        }
    };
};

// Cache invalidation
export const invalidateCache = async (pattern) => {
    try {
        const keys = await redis.keys(`cache:${pattern}`);
        if (keys.length > 0) {
            await redis.del(keys);
        }
    } catch (error) {
        console.error('Cache invalidation error:', error);
    }
};

// Cache helpers
export const cacheHelpers = {
    // Set cache with expiration
    set: async (key, value, duration) => {
        try {
            await redis.setex(`cache:${key}`, duration, JSON.stringify(value));
        } catch (error) {
            console.error('Cache set error:', error);
        }
    },

    // Get cached value
    get: async (key) => {
        try {
            const value = await redis.get(`cache:${key}`);
            return value ? JSON.parse(value) : null;
        } catch (error) {
            console.error('Cache get error:', error);
            return null;
        }
    },

    // Delete cache
    delete: async (key) => {
        try {
            await redis.del(`cache:${key}`);
        } catch (error) {
            console.error('Cache delete error:', error);
        }
    },

    // Clear all cache
    clear: async () => {
        try {
            const keys = await redis.keys('cache:*');
            if (keys.length > 0) {
                await redis.del(keys);
            }
        } catch (error) {
            console.error('Cache clear error:', error);
        }
    }
};

export default redis; 