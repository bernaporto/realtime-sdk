type Listener<T extends unknown[]> = (...args: T) => void;

/**
 * Type-safe event emitter with support for multiple event types.
 */
export class EventEmitter<TEvents extends Record<string, unknown[]>> {
  private listeners = new Map<keyof TEvents, Set<Listener<unknown[]>>>();

  on<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): () => void {
    const lSet = this.listeners.get(event) ?? new Set<Listener<unknown[]>>();

    if (!this.listeners.has(event)) {
      this.listeners.set(event, lSet);
    }

    lSet.add(listener as Listener<unknown[]>);

    return () => this.off(event, listener);
  }

  off<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): void {
    this.listeners.get(event)?.delete(listener as Listener<unknown[]>);
  }

  emit<K extends keyof TEvents>(event: K, ...args: TEvents[K]): void {
    this.listeners.get(event)?.forEach((listener) => {
      try {
        listener(...args);
      } catch (error) {
        console.error(`Error in event listener for "${String(event)}":`, error);
      }
    });
  }

  once<K extends keyof TEvents>(event: K, listener: Listener<TEvents[K]>): () => void {
    const wrapper = ((...args: TEvents[K]) => {
      this.off(event, wrapper);
      listener(...args);
    }) as Listener<TEvents[K]>;

    return this.on(event, wrapper);
  }

  removeAllListeners<K extends keyof TEvents>(event?: K): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }

  listenerCount<K extends keyof TEvents>(event: K): number {
    return this.listeners.get(event)?.size ?? 0;
  }
}
