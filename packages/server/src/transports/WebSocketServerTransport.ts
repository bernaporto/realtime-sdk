import type { IncomingMessage } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import type { ServerTransport } from "../types";

type ConnectionCallback = (connectionId: string) => void;
type DisconnectCallback = (connectionId: string, reason?: string) => void;
type MessageCallback = (
  connectionId: string,
  data: Uint8Array | string,
) => void;
type ErrorCallback = (error: Error, connectionId?: string) => void;

export interface WebSocketServerTransportConfig {
  /** Port to listen on. */
  port: number;
  /** Host to bind to. Defaults to '0.0.0.0'. */
  host?: string;
  /** Path for WebSocket connections. Defaults to '/'. */
  path?: string;
  /** Custom authentication handler. */
  verifyClient?: (info: {
    origin: string;
    req: IncomingMessage;
    secure: boolean;
  }) => boolean | Promise<boolean>;
  /** Optional authentication validator called on connection. */
  onAuth?: (headers: Record<string, string | string[] | undefined>) => Promise<{
    valid: boolean;
    userId?: string;
  }>;
}

/**
 * WebSocket server transport for Node.js.
 * Uses the 'ws' library to provide WebSocket server functionality.
 */
export class WebSocketServerTransport implements ServerTransport {
  private config: WebSocketServerTransportConfig;
  private wss: WebSocketServer | null = null;
  private connections = new Map<string, WebSocket>();
  private connectionCounter = 0;

  // Callbacks
  private connectionCallbacks: ConnectionCallback[] = [];
  private disconnectCallbacks: DisconnectCallback[] = [];
  private messageCallbacks: MessageCallback[] = [];
  private errorCallbacks: ErrorCallback[] = [];

  constructor(config: WebSocketServerTransportConfig) {
    this.config = {
      host: "0.0.0.0",
      path: "/",
      ...config,
    };
  }

  async listen(): Promise<void> {
    if (this.wss) {
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        this.wss = new WebSocketServer(
          {
            port: this.config.port,
            host: this.config.host,
            path: this.config.path,
            verifyClient: this.config.verifyClient,
          },
          () => {
            resolve();
          },
        );

        this.wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
          this.handleConnection(ws, req);
        });

        this.wss.on("error", (error: Error) => {
          this.errorCallbacks.forEach((cb) => { cb(error) });
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  async close(): Promise<void> {
    if (!this.wss) {
      return;
    }

    return new Promise((resolve) => {
      // Close all client connections first
      for (const [connectionId, ws] of this.connections.entries()) {
        ws.close(1001, "Server shutting down");
        this.connections.delete(connectionId);
      }

      // Close the server
      this.wss?.close(() => {
        this.wss = null;
        resolve();
      });
    });
  }

  send(connectionId: string, data: Uint8Array | string): void {
    const ws = this.connections.get(connectionId);
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  }

  broadcast(data: Uint8Array | string): void {
    for (const ws of this.connections.values()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(data);
      }
    }
  }

  broadcastExcept(
    excludeConnectionId: string,
    data: Uint8Array | string,
  ): void {
    for (const [connectionId, ws] of this.connections.entries()) {
      if (
        connectionId !== excludeConnectionId &&
        ws.readyState === WebSocket.OPEN
      ) {
        ws.send(data);
      }
    }
  }

  onConnection(callback: ConnectionCallback): void {
    this.connectionCallbacks.push(callback);
  }

  onDisconnect(callback: DisconnectCallback): void {
    this.disconnectCallbacks.push(callback);
  }

  onMessage(callback: MessageCallback): void {
    this.messageCallbacks.push(callback);
  }

  onError(callback: ErrorCallback): void {
    this.errorCallbacks.push(callback);
  }

  private async handleConnection(ws: WebSocket, req: IncomingMessage): Promise<void> {
    // Validate auth if configured
    if (this.config.onAuth) {
      try {
        const headers = req.headers as Record<string, string | string[] | undefined>;
        const authResult = await this.config.onAuth(headers);

        if (!authResult.valid) {
          ws.close(1008, "Authentication failed");
          return;
        }

        // Could store userId for later use
        // (ws as any).userId = authResult.userId;
      } catch (error) {
        ws.close(1011, "Authentication error");
        this.errorCallbacks.forEach((cb) => { cb(error as Error) });
        return;
      }
    }

    // Generate unique connection ID
    const connectionId = `conn_${++this.connectionCounter}_${Date.now()}`;
    this.connections.set(connectionId, ws);

    // Notify connection callbacks
    this.connectionCallbacks.forEach((cb) => { cb(connectionId) });

    // Handle incoming messages
    ws.on("message", (data: Buffer) => {
      try {
        // Convert Buffer to string or Uint8Array as needed
        const message = data.toString("utf8");
        this.messageCallbacks.forEach((cb) => { cb(connectionId, message) });
      } catch (error) {
        this.errorCallbacks.forEach((cb) => { cb(error as Error, connectionId) });
      }
    });

    // Handle disconnection
    ws.on("close", (code: number, reason: Buffer) => {
      const reasonString = reason.toString("utf8") || `Code: ${code}`;
      this.connections.delete(connectionId);
      this.disconnectCallbacks.forEach((cb) => { cb(connectionId, reasonString) });
    });

    // Handle errors
    ws.on("error", (error: Error) => {
      this.errorCallbacks.forEach((cb) => { cb(error, connectionId) });
    });
  }

  /**
   * Gets the number of active connections.
   */
  get connectionCount(): number {
    return this.connections.size;
  }

  /**
   * Gets all active connection IDs.
   */
  getConnectionIds(): string[] {
    return Array.from(this.connections.keys());
  }
}
