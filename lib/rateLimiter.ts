import { RateLimiterRedis } from 'rate-limiter-flexible';
import Redis from 'ioredis';

/**
 * Rate limit configuration from environment variables with sensible defaults
 */
export const RATE_LIMIT_MAX_REQUESTS = parseInt(
  process.env.RATE_LIMIT_MAX_REQUESTS || '10',
  10
);

export const RATE_LIMIT_WINDOW_MINUTES = parseInt(
  process.env.RATE_LIMIT_WINDOW_MINUTES || '5',
  10
);

const RATE_LIMIT_DURATION_SECONDS = RATE_LIMIT_WINDOW_MINUTES * 60;

/**
 * Redis client for Upstash (via Vercel Redis)
 * Falls back to mock if no connection string provided (for development without Redis)
 */
const redisClient = process.env.REDIS_URL 
  ? new Redis(process.env.REDIS_URL)
  : null;

/**
 * Rate limiter using Redis (Upstash via Vercel)
 */
export const rateLimiter = redisClient
  ? new RateLimiterRedis({
      storeClient: redisClient,
      keyPrefix: 'ratelimit',
      points: RATE_LIMIT_MAX_REQUESTS,
      duration: RATE_LIMIT_DURATION_SECONDS,
      blockDuration: 0, // Don't block, just return error
    })
  : null;

/**
 * Check if request should be allowed and return user-friendly data
 */
export async function checkRateLimit(ip: string): Promise<{
  allowed: boolean;
  remaining: number;
  resetTime: number;
}> {
  if (!rateLimiter) {
    console.warn('Rate limiter not configured - allowing request without rate limiting');
    return {
      allowed: true,
      remaining: RATE_LIMIT_MAX_REQUESTS,
      resetTime: Date.now() + (RATE_LIMIT_WINDOW_MINUTES * 60 * 1000),
    };
  }

  try {
    const result = await rateLimiter.consume(ip);
    
    return {
      allowed: true,
      remaining: result.remainingPoints,
      resetTime: Date.now() + result.msBeforeNext,
    };
  } catch (rateLimiterRes: any) {
    // Rate limit exceeded
    return {
      allowed: false,
      remaining: 0,
      resetTime: Date.now() + rateLimiterRes.msBeforeNext,
    };
  }
}
