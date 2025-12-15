import type { ServerTransport } from "../types";

type ConnectionCallback = (connectionId: string) => void;
type DisconnectCallback = (connectionId: string, reason?: string) => void;
type MessageCallback = (connectionId: string, data: Uint8Array | string) => void;
type ErrorCallback = (error: Error, connectionId?: string) => void;

/**
 * Mock server transport for testing.
 */
export class MockServerTransport implements ServerTransport {
  private connections = new Set<string>();
  private connectionCallbacks: ConnectionCallback[] = [];
  private disconnectCallbacks: DisconnectCallback[] = [];
  private messageCallbacks: MessageCallback[] = [];
  private errorCallbacks: ErrorCallback[] = [];
  private sentMessages: Array<{ connectionId: string; data: Uint8Array | string }> = [];
  private broadcastMessages: Array<Uint8Array | string> = [];

  async listen(): Promise<void> {
    // No-op for mock
  }

  async close(): Promise<void> {
    this.connections.clear();
  }

  send(connectionId: string, data: Uint8Array | string): void {
    this.sentMessages.push({ connectionId, data });
  }

  broadcast(data: Uint8Array | string): void {
    this.broadcastMessages.push(data);
  }

  broadcastExcept(excludeConnectionId: string, data: Uint8Array | string): void {
    for (const connectionId of this.connections) {
      if (connectionId !== excludeConnectionId) {
        this.send(connectionId, data);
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

  // Test helpers

  /** Simulates a client connecting. */
  simulateConnection(connectionId: string): void {
    this.connections.add(connectionId);
    this.connectionCallbacks.forEach((cb) => { cb(connectionId) });
  }

  /** Simulates a client disconnecting. */
  simulateDisconnect(connectionId: string, reason?: string): void {
    this.connections.delete(connectionId);
    this.disconnectCallbacks.forEach((cb) => { cb(connectionId, reason) });
  }

  /** Simulates receiving a message from a client. */
  simulateMessage(connectionId: string, data: Uint8Array | string): void {
    this.messageCallbacks.forEach((cb) => { cb(connectionId, data) });
  }

  /** Gets messages sent to a specific client. */
  getSentMessages(connectionId?: string): Array<{ connectionId: string; data: Uint8Array | string }> {
    if (connectionId) {
      return this.sentMessages.filter((m) => m.connectionId === connectionId);
    }
    return this.sentMessages;
  }

  /** Gets all broadcast messages. */
  getBroadcastMessages(): Array<Uint8Array | string> {
    return this.broadcastMessages;
  }

  /** Clears recorded messages. */
  clearMessages(): void {
    this.sentMessages = [];
    this.broadcastMessages = [];
  }
}
