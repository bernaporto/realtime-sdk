export type StateListener<T> = (state: T) => void;
export type Unsubscribe = () => void;

/**
 * State adapter interface for storing and retrieving channel state.
 */
export interface StateAdapter<T = unknown> {
  get(): T | undefined;
  set(state: T): void;
  subscribe(listener: StateListener<T>): Unsubscribe;
  clear(): void;
}

/**
 * In-memory state adapter for simple use cases.
 */
export class InMemoryStateAdapter<T = unknown> implements StateAdapter<T> {
  private state: T | undefined;
  private listeners = new Set<StateListener<T>>();

  get(): T | undefined {
    return this.state;
  }

  set(state: T): void {
    this.state = state;
    this.notify();
  }

  subscribe(listener: StateListener<T>): Unsubscribe {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  clear(): void {
    this.state = undefined;
    this.listeners.clear();
  }

  private notify(): void {
    if (this.state !== undefined) {
      this.listeners.forEach((listener) => { listener(this.state as T) });
    }
  }
}

/**
 * Gets a value from an object by dot-separated path.
 */
export function getByPath<T>(obj: unknown, path: string): T | undefined {
  if (!path) return obj as T;

  const parts = path.split(".");
  let current: unknown = obj;

  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    current = (current as Record<string, unknown>)[part];
  }

  return current as T;
}

/**
 * Sets a value in an object by dot-separated path (immutable).
 */
export function setByPath<T>(obj: T, path: string, value: unknown): T {
  if (!path) return value as T;

  const parts = path.split(".");
  const result = Array.isArray(obj) ? [...obj] : { ...obj };

  let current: Record<string, unknown> = result as Record<string, unknown>;

  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    const next = current[part];
    current[part] = Array.isArray(next)
      ? [...next]
      : typeof next === "object" && next !== null
        ? { ...next }
        : {};
    current = current[part] as Record<string, unknown>;
  }

  current[parts[parts.length - 1]] = value;
  return result as T;
}
