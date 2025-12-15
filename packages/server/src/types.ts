import type { MessageEnvelope } from "@realtime-sdk/core";

/**
 * Extracted parameters from topic pattern matching.
 */
export type TopicParams = Record<string, string>;

/**
 * Context provided to channel event handlers.
 */
export interface HandlerContext {
	/** The connection ID of the client. */
	connectionId: string;
	/** Extracted parameters from the topic pattern. */
	params: TopicParams;
	/** The matched topic. */
	topic: string;
	/** Replies only to the requesting client. */
	reply: <T>(data: T) => void;
	/** Sends an error only to the requesting client. */
	replyError: (error: {
		message: string;
		code?: string;
		cause?: unknown;
	}) => void;
	/** Broadcasts to all clients subscribed to this channel. */
	broadcast: <T>(data: T) => void;
	/** Broadcasts to all clients except the sender. */
	broadcastExcludeSender: <T>(data: T) => void;
}

/**
 * Event handlers for a channel.
 */
export interface ChannelHandlers {
	/** Called when a client joins the channel. */
	init?: (
		message: MessageEnvelope,
		context: HandlerContext,
	) => Promise<void> | void;
	/** Called when a client sends an update. */
	update?: (
		message: MessageEnvelope,
		context: HandlerContext,
	) => Promise<void> | void;
	/** Called when a client leaves the channel. */
	leave?: (
		message: MessageEnvelope,
		context: HandlerContext,
	) => Promise<void> | void;
	/** Catch-all for any message type. */
	message?: (
		message: MessageEnvelope,
		context: HandlerContext,
	) => Promise<void> | void;
}

/**
 * Server lifecycle handlers.
 */
export interface ServerLifecycleHandlers {
	onClientConnect?: (connectionId: string) => void;
	onClientDisconnect?: (connectionId: string, reason?: string) => void;
	onError?: (
		error: Error,
		context?: { connectionId?: string; topic?: string },
	) => void;
}

/**
 * Server transport driver interface.
 */
export interface ServerTransport {
	/** Starts listening for connections. */
	listen(): Promise<void>;
	/** Stops the server. */
	close(): Promise<void>;
	/** Sends a message to a specific client. */
	send(connectionId: string, data: Uint8Array | string): void;
	/** Broadcasts to all connected clients. */
	broadcast(data: Uint8Array | string): void;
	/** Broadcasts to all clients except one. */
	broadcastExcept(excludeConnectionId: string, data: Uint8Array | string): void;
	/** Registers callback for new connections. */
	onConnection(callback: (connectionId: string) => void): void;
	/** Registers callback for disconnections. */
	onDisconnect(callback: (connectionId: string, reason?: string) => void): void;
	/** Registers callback for incoming messages. */
	onMessage(
		callback: (connectionId: string, data: Uint8Array | string) => void,
	): void;
	/** Registers callback for errors. */
	onError(callback: (error: Error, connectionId?: string) => void): void;
}
