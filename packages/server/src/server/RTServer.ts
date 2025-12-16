import {
	JsonSerializer,
	type MessageEnvelope,
	MessageFactory,
	type PresenceMember,
	type Serializer,
} from "@realtime-sdk/core";
import { JWTAuthProvider } from "../auth";
import { PresenceManager } from "../presence";
import { WebSocketServerDriver } from "../transports";
import type {
	ChannelHandlers,
	HandlerContext,
	ServerLifecycleHandlers,
	ServerTransport,
	TopicParams,
} from "../types";
import { matchTopic } from "./topicMatcher";

export interface RTServerAuthConfig {
	provider?: AuthProvider;
}

export interface AuthProvider {
	validateToken(token: string): Promise<{ valid: boolean; userId?: string }>;
}

export interface RTServerTransportConfig {
	driver: ServerTransport;
	serializer?: Serializer;
}

export interface RTServerConfig {
	auth?: RTServerAuthConfig;
	transport: RTServerTransportConfig;
	lifecycle?: ServerLifecycleHandlers;
}

interface RegisteredHandler {
	pattern: string;
	handlers: ChannelHandlers;
}

/**
 * RTServer is the main entry point for the realtime SDK on the server side.
 */
export class RTServer {
	private transport: ServerTransport;
	private serializer: Serializer;
	private lifecycle: ServerLifecycleHandlers;
	private handlers: RegisteredHandler[] = [];
	private subscriptions = new Map<string, Set<string>>(); // topic -> connectionIds
	private connectionTopics = new Map<string, Set<string>>(); // connectionId -> topics
	private messageFactory: MessageFactory;
	private presenceManager = new PresenceManager();

	// Static exports for convenience
	static JsonSerializer = JsonSerializer;
	static WebSocketDriver = WebSocketServerDriver;
	static JWTAuthProvider = JWTAuthProvider;

	/**
	 * Helper to create an auth callback for WebSocket transport from an AuthProvider.
	 */
	static createAuthCallback(provider: AuthProvider) {
		return async (headers: Record<string, string | string[] | undefined>) => {
			const authHeader = headers.authorization || headers.Authorization;

			if (!authHeader) {
				return { valid: false };
			}

			const authValue = Array.isArray(authHeader) ? authHeader[0] : authHeader;
			const token = authValue.replace(/^Bearer\s+/i, "");

			return await provider.validateToken(token);
		};
	}

	constructor(config: RTServerConfig) {
		this.transport = config.transport.driver;
		this.serializer = config.transport.serializer ?? new JsonSerializer();
		this.lifecycle = config.lifecycle ?? {};
		this.messageFactory = new MessageFactory({ source: "server" });

		this.setupTransportListeners();
	}

	/** Registers handlers for a topic pattern. */
	on(pattern: string, handlers: ChannelHandlers): this {
		this.handlers.push({ pattern, handlers });
		return this;
	}

	/** Starts the server. */
	async listen(): Promise<void> {
		await this.transport.listen();
	}

	/** Stops the server. */
	async close(): Promise<void> {
		await this.transport.close();
		this.subscriptions.clear();
		this.connectionTopics.clear();
	}

	private setupTransportListeners(): void {
		this.transport.onConnection((connectionId) => {
			this.connectionTopics.set(connectionId, new Set());
			this.lifecycle.onClientConnect?.(connectionId);
		});

		this.transport.onDisconnect((connectionId, reason) => {
			this.handleDisconnect(connectionId);
			this.lifecycle.onClientDisconnect?.(connectionId, reason);
		});

		this.transport.onMessage((connectionId, data) => {
			this.handleMessage(connectionId, data).catch((error) => {
				this.lifecycle.onError?.(error as Error, { connectionId });
			});
		});

		this.transport.onError((error, connectionId) => {
			this.lifecycle.onError?.(error, { connectionId });
		});
	}

	private async handleMessage(
		connectionId: string,
		data: Uint8Array | string,
	): Promise<void> {
		const message = this.serializer.decode<MessageEnvelope>(data);
		const topic = message.topic;

		console.log(
			`[RTServer] Received message type="${message.type}" topic="${topic}"`,
		);

		// Find matching handler
		for (const { pattern, handlers } of this.handlers) {
			const params = matchTopic(pattern, topic);
			if (params) {
				const context = this.createContext(connectionId, topic, params);
				await this.invokeHandler(message, handlers, context);
				return;
			}
		}

		// No handler found - could log or ignore
	}

	private async invokeHandler(
		message: MessageEnvelope,
		handlers: ChannelHandlers,
		context: HandlerContext,
	): Promise<void> {
		const { topic, connectionId } = context;

		console.log(
			`[RTServer] invokeHandler: type="${message.type}", payload=`,
			message.payload,
		);

		// Handle join/init
		if (
			message.type === "command" &&
			(message.payload as { action?: string }).action === "join"
		) {
			console.log(
				`[RTServer] Adding subscription for ${connectionId} to topic="${topic}"`,
			);
			this.addSubscription(connectionId, topic);
			if (handlers.init) {
				await handlers.init(message, context);
			}
			return;
		}

		// Handle leave
		if (
			message.type === "command" &&
			(message.payload as { action?: string }).action === "leave"
		) {
			// Also leave presence when leaving the channel
			this.handlePresenceLeave(connectionId, topic);
			this.removeSubscription(connectionId, topic);
			if (handlers.leave) {
				await handlers.leave(message, context);
			}
			return;
		}

		// Handle presence commands
		if (message.type === "command") {
			const payload = message.payload as { action?: string; data?: unknown };
			
			if (payload.action === "presence:enter") {
				this.handlePresenceEnter(connectionId, topic, payload.data);
				return;
			}
			
			if (payload.action === "presence:leave") {
				this.handlePresenceLeave(connectionId, topic);
				return;
			}
			
			if (payload.action === "presence:update") {
				this.handlePresenceUpdate(connectionId, topic, payload.data);
				return;
			}
			
			if (payload.action === "presence:sync") {
				this.handlePresenceSync(connectionId, topic);
				return;
			}
		}

		// Handle update (command with data)
		if (message.type === "command" && handlers.update) {
			console.log(`[RTServer] Routing command to update handler`);
			await handlers.update(message, context);
			return;
		}

		// Handle event messages - also route to update handler
		if (message.type === "event" && handlers.update) {
			console.log(`[RTServer] Routing event to update handler`);
			await handlers.update(message, context);
			return;
		}

		// Fallback to generic message handler
		if (handlers.message) {
			await handlers.message(message, context);
		}
	}

	private createContext(
		connectionId: string,
		topic: string,
		params: TopicParams,
	): HandlerContext {
		return {
			connectionId,
			topic,
			params,
			reply: <T>(data: T) => {
				const message = this.messageFactory.snapshot(topic, data);
				this.transport.send(connectionId, this.serializer.encode(message));
			},
			replyError: (error) => {
				const message = this.messageFactory.error(topic, error.message, {
					code: error.code,
					cause: error.cause,
				});
				this.transport.send(connectionId, this.serializer.encode(message));
			},
			broadcast: <T>(data: T) => {
				const subscribers = this.subscriptions.get(topic);
				console.log(
					`[RTServer] Broadcasting to topic="${topic}", subscribers: ${subscribers ? Array.from(subscribers).join(", ") : "none"}`,
				);
				if (subscribers) {
					const message = this.messageFactory.event(topic, data);
					const encoded = this.serializer.encode(message);
					console.log(
						`[RTServer] Sending to ${subscribers.size} subscriber(s)`,
					);
					for (const subConnectionId of subscribers) {
						console.log(`[RTServer] Sending to ${subConnectionId}`);
						this.transport.send(subConnectionId, encoded);
					}
				}
			},
			broadcastExcludeSender: <T>(data: T) => {
				const subscribers = this.subscriptions.get(topic);
				if (subscribers) {
					const message = this.messageFactory.event(topic, data);
					const encoded = this.serializer.encode(message);
					for (const subConnectionId of subscribers) {
						if (subConnectionId !== connectionId) {
							this.transport.send(subConnectionId, encoded);
						}
					}
				}
			},
		};
	}

	private addSubscription(connectionId: string, topic: string): void {
		const subsSet = this.subscriptions.get(topic) ?? new Set<string>();

		if (!this.subscriptions.has(topic)) {
			this.subscriptions.set(topic, subsSet);
		}

		subsSet.add(connectionId);
		this.connectionTopics.get(connectionId)?.add(topic);
	}

	private removeSubscription(connectionId: string, topic: string): void {
		this.subscriptions.get(topic)?.delete(connectionId);
		this.connectionTopics.get(connectionId)?.delete(topic);

		// Clean up empty subscription sets
		if (this.subscriptions.get(topic)?.size === 0) {
			this.subscriptions.delete(topic);
		}
	}

	private handleDisconnect(connectionId: string): void {
		const topics = this.connectionTopics.get(connectionId);
		if (topics) {
			for (const topic of topics) {
				this.subscriptions.get(topic)?.delete(connectionId);
				if (this.subscriptions.get(topic)?.size === 0) {
					this.subscriptions.delete(topic);
				}
			}
		}
		this.connectionTopics.delete(connectionId);
	}
}
