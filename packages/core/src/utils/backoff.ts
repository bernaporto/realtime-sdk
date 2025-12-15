import type { BackoffConfig } from "../types/lifecycle";

const DEFAULT_CONFIG: Required<BackoffConfig> = {
  initialDelay: 1000,
  maxDelay: 30000,
  multiplier: 2,
  jitter: true,
  maxAttempts: Number.POSITIVE_INFINITY,
};

/**
 * Exponential backoff calculator with optional jitter.
 */
export class Backoff {
  private config: Required<BackoffConfig>;
  private attempt = 0;

  constructor(config: BackoffConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /** Returns the next delay and increments the attempt counter. */
  next(): number {
    const delay = Math.min(
      this.config.initialDelay * this.config.multiplier ** this.attempt,
      this.config.maxDelay,
    );

    this.attempt++;

    if (this.config.jitter) {
      // Add random jitter: 0.5x to 1.5x of the calculated delay
      return Math.floor(delay * (0.5 + Math.random()));
    }

    return delay;
  }

  /** Resets the attempt counter. */
  reset(): void {
    this.attempt = 0;
  }

  /** Current attempt number (0-indexed). */
  get attempts(): number {
    return this.attempt;
  }

  /** Whether the maximum attempts have been reached. */
  get exhausted(): boolean {
    return this.attempt >= this.config.maxAttempts;
  }
}

/**
 * Sleeps for the specified duration.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
