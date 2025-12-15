import type { Channel } from "../channel/Channel";
import { ChannelRegistry } from "../channel/ChannelRegistry";
import {
	type Middleware,
	MiddlewareChain,
	type MiddlewareContext,
} from "../middleware/MiddlewareChain";
import type { ChannelOptions } from "../types/channel";
import type {
	BackoffConfig,
	ConnectionState,
	LifecycleHandlers,
} from "../types/lifecycle";
import type { Message, MessageEnvelope } from "../types/message";
import type { Serializer } from "../types/serializer";
import type { Transport } from "../types/transport";
import { Backoff, sleep } from "../utils/backoff";
import { EventEmitter } from "../utils/eventEmitter";
import { generateId } from "../utils/id";

export interface AuthProvider {
	getToken(): Promise<string> | string;
	getHeaderName?(): string;
}

export interface ConnectionConfig {
	transport: Transport;
	serializer: Serializer;
	auth?: AuthProvider;
	lifecycle?: LifecycleHandlers;
	backoff?: BackoffConfig;
	autoReconnect?: boolean;
}

type ConnectionEvents = {
	stateChange: [ConnectionState, ConnectionState];
	message: [MessageEnvelope];
	error: [Error];
};

/**
 * Core connection class managing transport lifecycle, channels, and message routing.
 */
export class Connection {
	readonly id: string;

	private transport: Transport;
	private serializer: Serializer;
	private auth?: AuthProvider;
	private lifecycle: LifecycleHandlers;
	private backoff: Backoff;
	private autoReconnect: boolean;

	private _state: ConnectionState = "disconnected";
	private emitter = new EventEmitter<ConnectionEvents>();
	private channelRegistry: ChannelRegistry;
	private inboundMiddleware = new MiddlewareChain();
	private outboundMiddleware = new MiddlewareChain();
	private reconnectAbort: AbortController | null = null;

	constructor(config: ConnectionConfig) {
		this.id = generateId();
		this.transport = config.transport;
		this.serializer = config.serializer;
		this.auth = config.auth;
		this.lifecycle = config.lifecycle ?? {};
		this.backoff = new Backoff(config.backoff);
		this.autoReconnect = config.autoReconnect ?? true;

		this.channelRegistry = new ChannelRegistry({
			send: (msg) => this.sendMessage(msg),
			connectionId: this.id,
		});

		this.setupTransportListeners();
	}

	get state(): ConnectionState {
		return this._state;
	}

	get isConnected(): boolean {
		return this._state === "connected";
	}

	/** Adds inbound middleware (for received messages). */
	useInbound(middleware: Middleware): this {
		this.inboundMiddleware.use(middleware);
		return this;
	}

	/** Adds outbound middleware (for sent messages). */
	useOutbound(middleware: Middleware): this {
		this.outboundMiddleware.use(middleware);
		return this;
	}

	/** Connects to the server. */
	async connect(): Promise<void> {
		if (this._state === "connected" || this._state === "connecting") {
			return;
		}

		this.setState("connecting");
		this.lifecycle.onConnecting?.();

		try {
			// Get auth headers if provider exists
			const headers: Record<string, string> = {};
			if (this.auth) {
				const token = await this.auth.getToken();
				const headerName = this.auth.getHeaderName?.() || "Authorization";
				headers[headerName] = token;
			}

			await this.transport.open(headers);
			this.backoff.reset();
			this.setState("connected");
			this.lifecycle.onConnected?.();
		} catch (error) {
			this.handleConnectionError(error as Error);
			throw error;
		}
	}

	/** Disconnects from the server. */
	async disconnect(): Promise<void> {
		this.reconnectAbort?.abort();
		this.reconnectAbort = null;

		if (this._state === "disconnected") {
			return;
		}

		this.channelRegistry.clear();
		await this.transport.close();
		this.setState("disconnected");
		this.lifecycle.onDisconnected?.("manual");
	}

	/** Gets or creates a channel for the given topic. */
	channel(topic: string, options?: ChannelOptions): Channel {
		return this.channelRegistry.channel(topic, options);
	}

	/** Subscribes to connection state changes. */
	onStateChange(
		callback: (newState: ConnectionState, oldState: ConnectionState) => void,
	): () => void {
		return this.emitter.on("stateChange", callback);
	}

	/** Subscribes to all incoming messages. */
	onMessage(callback: (message: MessageEnvelope) => void): () => void {
		return this.emitter.on("message", callback);
	}

	/** Subscribes to connection errors. */
	onError(callback: (error: Error) => void): () => void {
		return this.emitter.on("error", callback);
	}

	private setupTransportListeners(): void {
		this.transport.onMessage((data) => {
			this.handleIncomingMessage(data);
		});

		this.transport.onClose((reason) => {
			if (this._state === "disconnected") return;

			this.lifecycle.onDisconnected?.(reason);

			if (this.autoReconnect && this._state === "connected") {
				this.attemptReconnect();
			} else {
				this.setState("disconnected");
			}
		});

		this.transport.onError((error) => {
			this.emitter.emit("error", error);
			this.lifecycle.onError?.(error);
		});
	}

	private async handleIncomingMessage(
		data: Uint8Array | string,
	): Promise<void> {
		try {
			const message = this.serializer.decode<MessageEnvelope>(data);
			console.log(
				`[Connection] Received message type="${message.type}" topic="${message.topic}"`,
			);

			const context: MiddlewareContext = {
				direction: "inbound",
				connection: { id: this.id },
			};

			await this.inboundMiddleware.execute(message, context);

			this.emitter.emit("message", message);
			this.channelRegistry.routeMessage(message.topic, message as Message);
		} catch (error) {
			this.emitter.emit("error", error as Error);
		}
	}

	private async sendMessage(message: Message): Promise<void> {
		console.log(
			`[Connection] sendMessage called, isConnected=${this.isConnected}, state=${this._state}`,
		);
		if (!this.isConnected) {
			console.error(`[Connection] Cannot send - not connected!`);
			throw new Error("Cannot send message: not connected");
		}

		const context: MiddlewareContext = {
			direction: "outbound",
			connection: { id: this.id },
		};

		await this.outboundMiddleware.execute(message, context);

		const data = this.serializer.encode(message);
		console.log(
			`[Connection] Sending message type="${message.type}" to transport`,
		);
		this.transport.send(data);
	}

	private setState(newState: ConnectionState): void {
		const oldState = this._state;
		if (oldState === newState) return;

		this._state = newState;
		this.emitter.emit("stateChange", newState, oldState);
	}

	private handleConnectionError(error: Error): void {
		this.emitter.emit("error", error);
		this.lifecycle.onError?.(error);
	}

	private async attemptReconnect(): Promise<void> {
		if (this._state === "reconnecting") return;

		this.reconnectAbort = new AbortController();
		this.setState("reconnecting");

		while (!this.backoff.exhausted && !this.reconnectAbort.signal.aborted) {
			const delay = this.backoff.next();
			this.lifecycle.onReconnecting?.(this.backoff.attempts);

			await sleep(delay);

			if (this.reconnectAbort.signal.aborted) break;

			try {
				await this.transport.open();
				this.backoff.reset();
				this.setState("connected");
				this.lifecycle.onConnected?.();
				this.rejoinChannels();
				return;
			} catch {
				// Continue retry loop
			}
		}

		if (!this.reconnectAbort.signal.aborted) {
			this.setState("disconnected");
			this.lifecycle.onDisconnected?.("reconnect_failed");
		}
	}

	private rejoinChannels(): void {
		for (const channel of this.channelRegistry.all()) {
			if (channel.isJoined) {
				channel.join().catch((error) => {
					this.emitter.emit("error", error);
				});
			}
		}
	}
}
