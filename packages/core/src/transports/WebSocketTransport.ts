import type { Transport, TransportConfig } from "../types/transport";

type MessageCallback = (data: Uint8Array | string) => void;
type VoidCallback = () => void;
type CloseCallback = (reason?: string) => void;
type ErrorCallback = (error: Error) => void;

export interface WebSocketTransportConfig extends TransportConfig {
	/** Reconnect automatically on unexpected close. Handled by Connection, not transport. */
	binaryType?: "blob" | "arraybuffer";
}

/**
 * WebSocket transport implementation.
 * Works in both browser (native WebSocket) and Node.js (requires 'ws' package or Node 22+).
 */
export class WebSocketTransport implements Transport {
	private config: WebSocketTransportConfig;
	private socket: WebSocket | null = null;
	private messageCallbacks: MessageCallback[] = [];
	private openCallbacks: VoidCallback[] = [];
	private closeCallbacks: CloseCallback[] = [];
	private errorCallbacks: ErrorCallback[] = [];

	constructor(config: WebSocketTransportConfig) {
		this.config = config;
	}

	get isOpen(): boolean {
		return this.socket?.readyState === WebSocket.OPEN;
	}

	async open(headers?: Record<string, string>): Promise<void> {
		if (this.isOpen) return;

		return new Promise((resolve, reject) => {
			try {
				// Note: Browser WebSocket API doesn't support custom headers
				// Headers would need to be passed as query params or during upgrade
				// For now, we'll attach them to a custom protocols array if needed
				// Real implementation would require server-side coordination
				let url = this.config.url;

				// If headers are provided, append as query params (common pattern for auth)
				if (headers && Object.keys(headers).length > 0) {
					const params = new URLSearchParams();
					for (const [key, value] of Object.entries(headers)) {
						params.append(key, value);
					}
					const separator = url.includes('?') ? '&' : '?';
					url = `${url}${separator}${params.toString()}`;
				}

				this.socket = new WebSocket(url, this.config.protocols);

				if (this.config.binaryType) {
					this.socket.binaryType = this.config.binaryType;
				}

				this.socket.onopen = () => {
					this.openCallbacks.forEach((cb) => {
						cb();
					});
					resolve();
				};

				this.socket.onclose = (event) => {
					const reason = event.reason || `Code: ${event.code}`;
					this.closeCallbacks.forEach((cb) => {
						cb(reason);
					});
				};

				this.socket.onerror = () => {
					const error = new Error("WebSocket error");
					this.errorCallbacks.forEach((cb) => {
						cb(error);
					});
					if (this.socket?.readyState !== WebSocket.OPEN) {
						reject(error);
					}
				};

				this.socket.onmessage = (event) => {
					this.messageCallbacks.forEach((cb) => {
						cb(event.data);
					});
				};
			} catch (error) {
				reject(error);
			}
		});
	}

	async close(): Promise<void> {
		if (!this.socket) return;

		return new Promise((resolve) => {
			if (this.socket?.readyState === WebSocket.CLOSED) {
				resolve();
				return;
			}

			const onClose = () => {
				this.socket?.removeEventListener("close", onClose);
				resolve();
			};

			this.socket?.addEventListener("close", onClose);
			this.socket?.close(1000, "Client closed");
		});
	}

	send(data: Uint8Array | string): void {
		if (!this.isOpen) {
			throw new Error("WebSocket is not open");
		}
		this.socket?.send(data);
	}

	onMessage(callback: MessageCallback): void {
		this.messageCallbacks.push(callback);
	}

	onOpen(callback: VoidCallback): void {
		this.openCallbacks.push(callback);
	}

	onClose(callback: CloseCallback): void {
		this.closeCallbacks.push(callback);
	}

	onError(callback: ErrorCallback): void {
		this.errorCallbacks.push(callback);
	}

	async ping(): Promise<void> {
		// WebSocket protocol handles ping/pong at the protocol level.
		// For application-level ping, send a ping message through the channel layer.
		if (!this.isOpen) {
			throw new Error("WebSocket is not open");
		}
	}
}
