import type {
  ChannelOptions,
  Channel as IChannel,
  Unsubscribe,
} from "../types/channel";
import type { Message, MessageEnvelope } from "../types/message";
import { EventEmitter } from "../utils/eventEmitter";
import { generateId, timestamp } from "../utils/id";

type ChannelEvents = {
  message: [MessageEnvelope];
  joined: [];
  left: [];
  error: [Error];
};

interface ChannelDependencies {
  send: (message: Message) => void;
  connectionId: string;
}

/**
 * Channel implementation for pub/sub and request/response communication.
 */
export class Channel implements IChannel {
  readonly topic: string;
  private options: Required<ChannelOptions>;
  private deps: ChannelDependencies;
  private emitter = new EventEmitter<ChannelEvents>();
  private pendingRequests = new Map<
    string,
    { resolve: (value: unknown) => void; reject: (error: Error) => void }
  >();
  private _isJoined = false;

  constructor(
    topic: string,
    deps: ChannelDependencies,
    options: ChannelOptions = {},
  ) {
    this.topic = topic;
    this.deps = deps;
    this.options = {
      requestTimeout: options.requestTimeout ?? 30000,
    };
  }

  get isJoined(): boolean {
    return this._isJoined;
  }

  async join(): Promise<void> {
    if (this._isJoined) return;

    this.deps.send({
      type: "command",
      topic: this.topic,
      payload: { action: "join" },
      meta: this.createMeta(),
    });

    this._isJoined = true;
    this.emitter.emit("joined");
  }

  leave(): void {
    if (!this._isJoined) return;

    this.deps.send({
      type: "command",
      topic: this.topic,
      payload: { action: "leave" },
      meta: this.createMeta(),
    });

    this._isJoined = false;
    this.clearPendingRequests(new Error("Channel left"));
    this.emitter.emit("left");
  }

  subscribe<T = unknown>(
    callback: (message: MessageEnvelope<T>) => void,
  ): Unsubscribe {
    return this.emitter.on(
      "message",
      callback as (message: MessageEnvelope) => void,
    );
  }

  publish<T = unknown>(payload: T): void {
    this.deps.send({
      type: "event",
      topic: this.topic,
      payload,
      meta: this.createMeta(),
    });
  }

  send<T = unknown>(payload: T): void {
    this.deps.send({
      type: "command",
      topic: this.topic,
      payload,
      meta: this.createMeta(),
    });
  }

  request<TReq = unknown, TRes = unknown>(
    payload: TReq,
    timeout?: number,
  ): Promise<TRes> {
    const responseId = generateId();
    const timeoutMs = timeout ?? this.options.requestTimeout;

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingRequests.delete(responseId);
        reject(new Error(`Request timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      this.pendingRequests.set(responseId, {
        resolve: (value) => {
          clearTimeout(timer);
          resolve(value as TRes);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      });

      this.deps.send({
        type: "query",
        topic: this.topic,
        payload,
        responseId,
        meta: this.createMeta(),
      });
    });
  }

  /** Called by Connection when a message arrives for this channel. */
  handleMessage(message: MessageEnvelope): void {
    // Handle replies to pending requests
    if (
      (message.type === "reply" || message.type === "error") &&
      "replyTo" in message
    ) {
      const pending = this.pendingRequests.get(message.replyTo as string);
      if (pending) {
        this.pendingRequests.delete(message.replyTo as string);
        if (message.type === "error") {
          pending.reject(
            new Error((message.payload as { message: string }).message),
          );
        } else {
          pending.resolve(message.payload);
        }
        return;
      }
    }

    this.emitter.emit("message", message);
  }

  private createMeta() {
    return {
      id: generateId(),
      traceId: generateId(),
      timestamp: timestamp(),
      source: this.deps.connectionId,
    };
  }

  private clearPendingRequests(error: Error): void {
    for (const pending of this.pendingRequests.values()) {
      pending.reject(error);
    }
    this.pendingRequests.clear();
  }
}
