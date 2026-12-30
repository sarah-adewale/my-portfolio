import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';

export interface RateLimit {
  limit: number;
  ttl: number; // milliseconds
}

export const DEFAULT_RATE_LIMIT: RateLimit = { limit: 60, ttl: 60_000 };

const RATE_LIMIT_KEY = 'rate-limit';

/** Overrides the default per-IP limit for one route or controller. */
export const RateLimited = (limit: RateLimit) => SetMetadata(RATE_LIMIT_KEY, limit);

/**
 * In-memory fixed-window rate limit per client IP and route.
 * Replaces @nestjs/throttler, which is CommonJS and can't load the ESM-only Nest 12
 * packages inside Vercel's function runtime. State is per instance, which is fine at portfolio traffic.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const { limit, ttl } =
      this.reflector.getAllAndOverride<RateLimit | undefined>(RATE_LIMIT_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? DEFAULT_RATE_LIMIT;

    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const now = Date.now();
    const key = `${clientIp(req)}:${context.getClass().name}.${context.getHandler().name}`;

    let entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + ttl };
      this.hits.set(key, entry);
      this.sweep(now);
    }
    entry.count++;

    if (entry.count > limit) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }

  /** Drops expired windows so the map can't grow without bound. */
  private sweep(now: number) {
    if (this.hits.size < 1000) return;
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
  }
}

function clientIp(req: Request): string {
  // Vercel sets x-forwarded-for to the real client address
  const forwarded = req.headers['x-forwarded-for'];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim();
  return first || req.ip || 'unknown';
}
