import type { Transport } from "../types/transport";

type MessageCallback = (data: Uint8Array | string) => void;
type VoidCallback = () => void;
type CloseCallback = (reason?: string) => void;
type ErrorCallback = (error: Error) => void;

/**
 * Mock transport for testing without a real network connection.
 * Messages can be simulated by calling simulateMessage().
 */
export class MockTransport implements Transport {
  private _isOpen = false;
  private messageCallbacks: MessageCallback[] = [];
  private openCallbacks: VoidCallback[] = [];
  private closeCallbacks: CloseCallback[] = [];
  private errorCallbacks: ErrorCallback[] = [];

  /** Simulates network latency in milliseconds. */
  latency = 0;

  /** If set, open() will reject with this error. */
  openError: Error | null = null;

  /** Messages sent through this transport. */
  sentMessages: (Uint8Array | string)[] = [];

  get isOpen(): boolean {
    return this._isOpen;
  }

  async open(): Promise<void> {
    if (this.openError) {
      throw this.openError;
    }
    await this.delay();
    this._isOpen = true;
    this.openCallbacks.forEach((cb) => { cb() });
  }

  async close(): Promise<void> {
    await this.delay();
    this._isOpen = false;
    this.closeCallbacks.forEach((cb) => { cb("closed") });
  }

  send(data: Uint8Array | string): void {
    if (!this._isOpen) {
      throw new Error("Transport is not open");
    }
    this.sentMessages.push(data);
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
    if (!this._isOpen) {
      throw new Error("Transport is not open");
    }
    await this.delay();
  }

  /** Simulates receiving a message from the server. */
  simulateMessage(data: Uint8Array | string): void {
    this.messageCallbacks.forEach((cb) => { cb(data) });
  }

  /** Simulates an error on the transport. */
  simulateError(error: Error): void {
    this.errorCallbacks.forEach((cb) => { cb(error) });
  }

  /** Simulates the connection being closed by the server. */
  simulateClose(reason?: string): void {
    this._isOpen = false;
    this.closeCallbacks.forEach((cb) => { cb(reason) });
  }

  /** Clears recorded messages. */
  clearMessages(): void {
    this.sentMessages = [];
  }

  private delay(): Promise<void> {
    if (this.latency === 0) return Promise.resolve();
    return new Promise((resolve) => setTimeout(resolve, this.latency));
  }
}
