/**
 * Connection states representing the lifecycle of a connection.
 */
export type ConnectionState = "disconnected" | "connecting" | "connected" | "reconnecting";

/**
 * Lifecycle event handlers for connection state changes.
 */
export interface LifecycleHandlers {
  onConnecting?: () => void;
  onConnected?: () => void;
  onDisconnected?: (reason?: string) => void;
  onReconnecting?: (attempt: number) => void;
  onError?: (error: Error) => void;
}

/**
 * Backoff configuration for reconnection attempts.
 */
export interface BackoffConfig {
  /** Initial delay in milliseconds. Default: 1000 */
  initialDelay?: number;
  /** Maximum delay in milliseconds. Default: 30000 */
  maxDelay?: number;
  /** Multiplier for exponential growth. Default: 2 */
  multiplier?: number;
  /** Whether to add random jitter. Default: true */
  jitter?: boolean;
  /** Maximum number of attempts before giving up. Default: Infinity */
  maxAttempts?: number;
}
