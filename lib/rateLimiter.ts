interface RateLimiterStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

class SimpleRateLimiter {
  private store: RateLimiterStore = {};
  private maxAttempts: number;
  private windowMs: number;

  constructor(maxAttempts: number, windowMs: number) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
  }

  async consume(key: string): Promise<void> {
    const now = Date.now();
    const record = this.store[key];

    if (!record || now > record.resetTime) {
      this.store[key] = {
        count: 1,
        resetTime: now + this.windowMs,
      };
      return;
    }

    if (record.count >= this.maxAttempts) {
      throw new Error('Rate limit exceeded');
    }

    record.count++;
  }

  async penalty(key: string): Promise<void> {
    const now = Date.now();
    const record = this.store[key];

    if (!record || now > record.resetTime) {
      this.store[key] = {
        count: 2, // Penalty adds extra attempts
        resetTime: now + this.windowMs,
      };
    } else {
      record.count += 1;
    }
  }
}

// Export instances
export const loginRateLimiter = new SimpleRateLimiter(5, 15 * 60 * 1000); // 5 attempts per 15 minutes
export const registerRateLimiter = new SimpleRateLimiter(3, 60 * 60 * 1000); // 3 attempts per hour
