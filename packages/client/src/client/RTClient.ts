import {
	type AuthProvider,
	type BackoffConfig,
	Connection,
	type ConnectionConfig,
	type ConnectionState,
	type Channel as CoreChannel,
	JsonSerializer,
	type LifecycleHandlers,
	type Serializer,
	type Transport,
	WebSocketDriver,
} from "@realtime-sdk/core";
import { JWTAuthProvider } from "../auth";
import {
	ConflictResolution,
	type ConflictResolver,
	InMemoryStateAdapter,
	type StateAdapter,
	StateManager,
} from "../state";

export type { AuthProvider };

export interface RTClientAuthConfig {
	provider?: AuthProvider;
}

export interface RTClientTransportConfig {
	driver: Transport;
	serializer?: Serializer;
}

/**
 * Factory type for creating StateAdapter instances.
 * Each channel will receive its own adapter instance.
 */
export type StateAdapterFactory<T = unknown> = new () => StateAdapter<T>;

export interface RTClientStateConfig<T = unknown> {
	/**
	 * Factory (constructor) for creating StateAdapter instances.
	 * Each channel will get its own adapter instance.
	 * Defaults to InMemoryStateAdapter.
	 */
	adapterFactory?: StateAdapterFactory<T>;
	conflictResolution?: ConflictResolver<T>;
}

export interface RTClientConfig {
	auth?: RTClientAuthConfig;
	transport: RTClientTransportConfig;
	lifecycle?: LifecycleHandlers;
	backoff?: BackoffConfig;
	state?: RTClientStateConfig;
}

/**
 * RTClient is the main entry point for the realtime SDK on the client side.
 */
export class RTClient {
	private connection: Connection;
	private channels = new Map<string, ClientChannel>();
	private defaultStateConfig: RTClientStateConfig;

	// Static exports for convenience
	static WebSocketDriver = WebSocketDriver;
	static JsonSerializer = JsonSerializer;
	static InMemoryStateAdapter = InMemoryStateAdapter;
	static ConflictResolution = ConflictResolution;
	static JWTAuthProvider = JWTAuthProvider;

	constructor(config: RTClientConfig) {
		this.defaultStateConfig = config.state ?? {};

		const connectionConfig: ConnectionConfig = {
			transport: config.transport.driver,
			serializer: config.transport.serializer ?? new JsonSerializer(),
			auth: config.auth?.provider,
			lifecycle: config.lifecycle,
			backoff: config.backoff,
		};

		this.connection = new Connection(connectionConfig);
	}

	/** Connects to the server. */
	async connect(): Promise<void> {
		await this.connection.connect();
	}

	/** Disconnects from the server. */
	async disconnect(): Promise<void> {
		await this.connection.disconnect();
		this.channels.clear();
	}

	/** Gets the current connection state. */
	get state(): ConnectionState {
		return this.connection.state;
	}

	/** Whether the client is connected. */
	get isConnected(): boolean {
		return this.connection.isConnected;
	}

	/** Gets the unique client/connection ID. */
	get id(): string {
		return this.connection.id;
	}

	/** Gets or creates a channel with state management. */
	channel<T = unknown>(
		topic: string,
		stateConfig?: RTClientStateConfig<T>,
	): ClientChannel<T> {
		let channel = this.channels.get(topic) as ClientChannel<T> | undefined;

		if (!channel) {
			const coreChannel = this.connection.channel(topic);
			const config: RTClientStateConfig<T> = {
				adapterFactory:
					stateConfig?.adapterFactory ??
					(this.defaultStateConfig.adapterFactory as
						| StateAdapterFactory<T>
						| undefined),
				conflictResolution:
					stateConfig?.conflictResolution ??
					(this.defaultStateConfig.conflictResolution as
						| ConflictResolver<T>
						| undefined),
			};
			channel = new ClientChannel<T>(coreChannel, config);
			this.channels.set(topic, channel as ClientChannel);
		}

		return channel;
	}

	/** Subscribes to connection state changes. */
	onStateChange(callback: (state: ConnectionState) => void): () => void {
		return this.connection.onStateChange((newState) => callback(newState));
	}

	/** The underlying connection instance. */
	get raw(): Connection {
		return this.connection;
	}
}

/**
 * Client channel with state management capabilities.
 */
export class ClientChannel<T = unknown> {
	private coreChannel: CoreChannel;
	readonly state: StateManager<T>;

	constructor(coreChannel: CoreChannel, stateConfig: RTClientStateConfig<T>) {
		this.coreChannel = coreChannel;

		// Create a new adapter instance using the factory, or default to InMemoryStateAdapter
		const AdapterClass = stateConfig.adapterFactory ?? InMemoryStateAdapter;
		const adapter = new AdapterClass() as StateAdapter<T>;

		this.state = new StateManager<T>({
			adapter,
			conflictResolver: stateConfig.conflictResolution,
		});

		// Handle incoming messages
		this.coreChannel.subscribe((message) => {
			if (message.type === "snapshot") {
				this.state.set(message.payload as T);
			} else if (message.type === "event") {
				const payload = message.payload as { path?: string; value?: unknown };
				if (payload.path !== undefined && payload.value !== undefined) {
					this.state.setPath(payload.path, payload.value);
				}
			}
		});
	}

	/** The topic of this channel. */
	get topic(): string {
		return this.coreChannel.topic;
	}

	/** Whether this channel is joined. */
	get isJoined(): boolean {
		return this.coreChannel.isJoined;
	}

	/** Joins the channel. */
	async join(): Promise<void> {
		await this.coreChannel.join();
	}

	/** Leaves the channel. */
	leave(): void {
		this.coreChannel.leave();
		this.state.clear();
	}

	/** Sends a state update to the server. */
	sendUpdate(update: { path: string; value: unknown }): void {
		this.coreChannel.send(update);
	}

	/** Publishes an event to the channel. */
	publish<P = unknown>(payload: P): void {
		this.coreChannel.publish(payload);
	}

	/** Sends a request and waits for a response. */
	request<TReq = unknown, TRes = unknown>(
		payload: TReq,
		timeout?: number,
	): Promise<TRes> {
		return this.coreChannel.request<TReq, TRes>(payload, timeout);
	}

	/** Subscribes to all messages on this channel. */
	subscribe(callback: (message: unknown) => void): () => void {
		return this.coreChannel.subscribe(callback);
	}
}
