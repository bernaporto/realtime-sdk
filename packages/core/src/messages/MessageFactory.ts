import type {
	Command,
	ErrorMessage,
	Event,
	MessageEnvelope,
	MessageMeta,
	PresenceAction,
	PresenceMember,
	PresenceMessage,
	Query,
	Reply,
	Snapshot,
} from "../types/message";
import { generateId, timestamp } from "../utils/id";

export interface MessageFactoryConfig {
	/** Default source identifier for messages. */
	source: string;
	/** Default schema version. */
	version?: number;
}

/**
 * Factory for creating well-formed messages with proper metadata.
 */
export class MessageFactory {
	private config: MessageFactoryConfig;

	constructor(config: MessageFactoryConfig) {
		this.config = config;
	}

	private createMeta(overrides?: Partial<MessageMeta>): MessageMeta {
		return {
			id: generateId(),
			traceId: overrides?.traceId ?? generateId(),
			timestamp: timestamp(),
			source: this.config.source,
			version: this.config.version,
			...overrides,
		};
	}

	event<T>(topic: string, payload: T, meta?: Partial<MessageMeta>): Event<T> {
		return {
			type: "event",
			topic,
			payload,
			meta: this.createMeta(meta),
		};
	}

	command<T>(
		topic: string,
		payload: T,
		meta?: Partial<MessageMeta>,
	): Command<T> {
		return {
			type: "command",
			topic,
			payload,
			meta: this.createMeta(meta),
		};
	}

	query<T>(topic: string, payload: T, meta?: Partial<MessageMeta>): Query<T> {
		return {
			type: "query",
			topic,
			payload,
			responseId: generateId(),
			meta: this.createMeta(meta),
		};
	}

	snapshot<T>(
		topic: string,
		payload: T,
		meta?: Partial<MessageMeta>,
	): Snapshot<T> {
		return {
			type: "snapshot",
			topic,
			payload,
			meta: this.createMeta(meta),
		};
	}

	reply<T>(
		topic: string,
		payload: T,
		replyTo: string,
		meta?: Partial<MessageMeta>,
	): Reply<T> {
		return {
			type: "reply",
			topic,
			payload,
			replyTo,
			meta: this.createMeta(meta),
		};
	}

	error(
		topic: string,
		message: string,
		options?: { code?: string; cause?: unknown; replyTo?: string },
		meta?: Partial<MessageMeta>,
	): ErrorMessage {
		return {
			type: "error",
			topic,
			payload: { message, code: options?.code, cause: options?.cause },
			replyTo: options?.replyTo,
			meta: this.createMeta(meta),
		};
	}

	presence<T>(
		topic: string,
		action: PresenceAction,
		options?: {
			member?: PresenceMember<T>;
			members?: PresenceMember<T>[];
		},
		meta?: Partial<MessageMeta>,
	): PresenceMessage<T> {
		return {
			type: "presence",
			topic,
			payload: {
				action,
				member: options?.member,
				members: options?.members,
			},
			meta: this.createMeta(meta),
		};
	}
}

/**
 * Type guard to check if a value is a valid MessageEnvelope.
 */
export function isMessageEnvelope(value: unknown): value is MessageEnvelope {
	if (typeof value !== "object" || value === null) return false;

	const msg = value as Record<string, unknown>;
	return (
		typeof msg.type === "string" &&
		["event", "command", "query", "snapshot", "reply", "error", "presence"].includes(
			msg.type,
		) &&
		typeof msg.topic === "string" &&
		typeof msg.meta === "object" &&
		msg.meta !== null
	);
}

/**
 * Type guards for specific message types.
 */
export const isEvent = (msg: MessageEnvelope): msg is Event =>
	msg.type === "event";
export const isCommand = (msg: MessageEnvelope): msg is Command =>
	msg.type === "command";
export const isQuery = (msg: MessageEnvelope): msg is Query =>
	msg.type === "query";
export const isSnapshot = (msg: MessageEnvelope): msg is Snapshot =>
	msg.type === "snapshot";
export const isReply = (msg: MessageEnvelope): msg is Reply =>
	msg.type === "reply";
export const isError = (msg: MessageEnvelope): msg is ErrorMessage =>
	msg.type === "error";
export const isPresence = (msg: MessageEnvelope): msg is PresenceMessage =>
	msg.type === "presence";
