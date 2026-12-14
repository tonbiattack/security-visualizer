export interface LimitResult {
  allowed: boolean;
  /** この判定の後に残る回数 */
  remaining: number;
  /** 拒否された場合、次に許可されるまでのミリ秒 */
  retryAfterMs: number;
}

/**
 * 固定窓ではなくスライディング窓で数える簡易リミッター。
 * key ごとに直近 windowMs のヒット時刻だけを保持する。
 */
export class SlidingLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly history = new Map<string, number[]>();

  constructor(limit: number, windowMs: number) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  hit(key: string, now: number): LimitResult {
    const since = now - this.windowMs;
    const times = (this.history.get(key) ?? []).filter((time) => time > since);
    if (times.length >= this.limit) {
      const retryAfterMs = Math.max(0, times[0] + this.windowMs - now);
      this.history.set(key, times);
      return { allowed: false, remaining: 0, retryAfterMs };
    }
    times.push(now);
    this.history.set(key, times);
    return { allowed: true, remaining: this.limit - times.length, retryAfterMs: 0 };
  }

  /** テストとリセット用。 */
  clear(): void {
    this.history.clear();
  }
}
