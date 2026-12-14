import { describe, expect, it } from 'vitest';
import { SlidingLimiter } from './rateLimit';

describe('SlidingLimiter', () => {
  it('allows up to the limit inside the window', () => {
    const limiter = new SlidingLimiter(3, 10_000);
    expect(limiter.hit('ip', 0).allowed).toBe(true);
    expect(limiter.hit('ip', 100).remaining).toBe(1);
    const third = limiter.hit('ip', 200);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);
    expect(limiter.hit('ip', 300).allowed).toBe(false);
  });

  it('reports how long to wait before the next slot frees up', () => {
    const limiter = new SlidingLimiter(2, 10_000);
    limiter.hit('ip', 0);
    limiter.hit('ip', 1_000);
    const blocked = limiter.hit('ip', 2_000);
    expect(blocked.retryAfterMs).toBe(8_000);
  });

  it('frees slots as old hits leave the window (sliding, not fixed buckets)', () => {
    const limiter = new SlidingLimiter(2, 10_000);
    limiter.hit('ip', 0);
    limiter.hit('ip', 9_000);
    expect(limiter.hit('ip', 10_001).allowed).toBe(true);
    expect(limiter.hit('ip', 10_002).allowed).toBe(false);
  });

  it('counts each key independently', () => {
    const limiter = new SlidingLimiter(1, 5_000);
    expect(limiter.hit('a', 0).allowed).toBe(true);
    expect(limiter.hit('a', 1).allowed).toBe(false);
    expect(limiter.hit('b', 1).allowed).toBe(true);
  });
});
