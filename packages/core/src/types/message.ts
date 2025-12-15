/**
 * Quality of Service levels for message delivery guarantees.
 */
export type QoS = "at-most-once" | "at-least-once" | "exactly-once";

/**
 * Message metadata included in every envelope for observability and idempotency.
 */
export interface MessageMeta {
  id: string;
  traceId: string;
  timestamp: number;
  source: string;
  version?: number;
  qos?: QoS;
}

/**
 * Base message envelope that wraps all messages in the system.
 */
export interface MessageEnvelope<T = unknown> {
  type: "event" | "command" | "query" | "snapshot" | "reply" | "error";
  topic: string;
  payload: T;
  meta: MessageMeta;
}

/**
 * Event: A fact that has occurred, broadcast to subscribers.
 */
export interface Event<T = unknown> extends MessageEnvelope<T> {
  type: "event";
}

/**
 * Command: A request to perform an action.
 */
export interface Command<T = unknown> extends MessageEnvelope<T> {
  type: "command";
}

/**
 * Query: A request for data that expects a response.
 */
export interface Query<T = unknown> extends MessageEnvelope<T> {
  type: "query";
  responseId: string;
}

/**
 * Snapshot: Initial state delivery after subscription or reconnection.
 */
export interface Snapshot<T = unknown> extends MessageEnvelope<T> {
  type: "snapshot";
}

/**
 * Reply: Response to a query or command.
 */
export interface Reply<T = unknown> extends MessageEnvelope<T> {
  type: "reply";
  replyTo: string;
}

/**
 * Error: Error response to a failed request.
 */
export interface ErrorMessage extends MessageEnvelope<{ message: string; code?: string; cause?: unknown }> {
  type: "error";
  replyTo?: string;
}

export type Message<T = unknown> = Event<T> | Command<T> | Query<T> | Snapshot<T> | Reply<T> | ErrorMessage;
