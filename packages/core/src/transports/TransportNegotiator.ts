import type { Transport } from "../types/transport";

/**
 * Error thrown when all transport candidates fail to connect.
 */
export class TransportNegotiationError extends Error {
  readonly errors: Error[];

  constructor(message: string, errors: Error[]) {
    super(message);
    this.name = "TransportNegotiationError";
    this.errors = errors;
  }
}

export interface TransportCandidate {
  /** Factory function to create the transport. */
  create: () => Transport;
  /** Optional check if this transport is supported in the current environment. */
  isSupported?: () => boolean;
}

export interface TransportNegotiatorConfig {
  /** Ordered list of transport candidates to try. First successful wins. */
  candidates: TransportCandidate[];
  /** Timeout for each connection attempt in milliseconds. Default: 5000 */
  timeout?: number;
}

/**
 * Attempts transports in order until one connects successfully.
 * Useful for graceful degradation (e.g., WebTransport → WebSocket → Polling).
 */
export class TransportNegotiator {
  private config: Required<TransportNegotiatorConfig>;

  constructor(config: TransportNegotiatorConfig) {
    this.config = {
      candidates: config.candidates,
      timeout: config.timeout ?? 5000,
    };
  }

  /**
   * Tries each transport candidate in order.
   * Returns the first transport that connects successfully.
   * Throws if all candidates fail.
   */
  async negotiate(): Promise<Transport> {
    const supported = this.config.candidates.filter(
      (c) => !c.isSupported || c.isSupported(),
    );

    if (supported.length === 0) {
      throw new Error("No supported transports available");
    }

    const errors: Error[] = [];

    for (const candidate of supported) {
      try {
        const transport = candidate.create();
        await this.tryConnect(transport);
        return transport;
      } catch (error) {
        errors.push(error as Error);
      }
    }

    throw new TransportNegotiationError(
      `All transports failed: ${errors.map((e) => e.message).join(", ")}`,
      errors,
    );
  }

  private tryConnect(transport: Transport): Promise<void> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error("Connection timeout"));
      }, this.config.timeout);

      transport
        .open()
        .then(() => {
          clearTimeout(timer);
          resolve();
        })
        .catch((error) => {
          clearTimeout(timer);
          reject(error);
        });
    });
  }
}

/**
 * Helper to check if WebSocket is available in the current environment.
 */
export function isWebSocketSupported(): boolean {
  return typeof WebSocket !== "undefined";
}

/**
 * Helper to check if WebTransport is available (experimental).
 */
export function isWebTransportSupported(): boolean {
  return typeof globalThis !== "undefined" && "WebTransport" in globalThis;
}
