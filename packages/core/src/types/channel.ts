import type { MessageEnvelope } from "./message";

export type Unsubscribe = () => void;

/**
 * Channel represents a logical topic for pub/sub and request/response communication.
 * Multiple channels are multiplexed over a single transport connection.
 */
export interface Channel {
  /** The topic pattern this channel is subscribed to. */
  readonly topic: string;

  /** Whether this channel is currently joined/active. */
  readonly isJoined: boolean;

  /** Joins the channel and starts receiving messages. */
  join(): Promise<void>;

  /** Leaves the channel and stops receiving messages. */
  leave(): void;

  /** Subscribes to messages on this channel. */
  subscribe<T = unknown>(callback: (message: MessageEnvelope<T>) => void): Unsubscribe;

  /** Publishes an event to this channel. */
  publish<T = unknown>(payload: T): void;

  /** Sends a command and waits for acknowledgment. */
  send<T = unknown>(payload: T): void;

  /** Sends a query and waits for a response. */
  request<TReq = unknown, TRes = unknown>(payload: TReq, timeout?: number): Promise<TRes>;
}

/**
 * Options for creating a channel.
 */
export interface ChannelOptions {
  /** Timeout for request/response operations in milliseconds. */
  requestTimeout?: number;
}
