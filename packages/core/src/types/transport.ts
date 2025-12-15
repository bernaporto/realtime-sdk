/**
 * Transport adapter interface.
 * Implementations handle the actual network communication (WebSocket, WebTransport, etc.).
 */
export interface Transport {
	/** Opens the transport connection. */
	open(headers?: Record<string, string>): Promise<void>;

	/** Closes the transport connection. */
	close(): Promise<void>;

	/** Sends raw data through the transport. */
	send(data: Uint8Array | string): void;

	/** Registers a callback for incoming messages. */
	onMessage(callback: (data: Uint8Array | string) => void): void;

	/** Registers a callback for when the connection opens. */
	onOpen(callback: () => void): void;

	/** Registers a callback for when the connection closes. */
	onClose(callback: (reason?: string) => void): void;

	/** Registers a callback for transport errors. */
	onError(callback: (error: Error) => void): void;

	/** Sends a ping to check connection health. */
	ping(): Promise<void>;

	/** Current connection state. */
	readonly isOpen: boolean;
}

/**
 * Configuration for creating a transport.
 */
export interface TransportConfig {
	url: string;
	protocols?: string[];
}
