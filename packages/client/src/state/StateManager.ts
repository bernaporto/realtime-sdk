import type { StateAdapter, StateListener, Unsubscribe } from "./StateAdapter";
import { getByPath, setByPath } from "./StateAdapter";

/**
 * Conflict resolution strategy.
 */
export type ConflictResolver<T> = (local: T, remote: T) => T;

/**
 * Built-in conflict resolution strategies.
 */
export const ConflictResolution = {
	/** Remote state always wins. */
	RemoteWins: <T>(_local: T, remote: T): T => remote,

	/** Local state always wins (last write wins). */
	LastWriteWins: <T>(local: T, _remote: T): T => local,

	/** Merge objects shallowly, remote takes precedence. */
	ShallowMerge: <T>(local: T, remote: T): T => ({
		...local,
		...remote,
	}),
};

export interface StateManagerConfig<T> {
	adapter: StateAdapter<T>;
	conflictResolver?: ConflictResolver<T>;
}

/**
 * Manages channel state with path-based access and conflict resolution.
 */
export class StateManager<T = unknown> {
	private adapter: StateAdapter<T>;
	private conflictResolver: ConflictResolver<T>;
	private pathListeners = new Map<string, Set<StateListener<unknown>>>();

	constructor(config: StateManagerConfig<T>) {
		this.adapter = config.adapter;
		this.conflictResolver =
			config.conflictResolver ?? ConflictResolution.RemoteWins;

		// Propagate state changes to path listeners
		this.adapter.subscribe((state) => {
			this.notifyPathListeners(state);
		});
	}

	/** Gets the full state. */
	get(): T | undefined {
		return this.adapter.get();
	}

	/** Gets a value by path. */
	getPath<V>(path: string): V | undefined {
		const state = this.adapter.get();
		if (state === undefined) return undefined;
		return getByPath<V>(state, path);
	}

	/** Sets the full state. */
	set(state: T): void {
		this.adapter.set(state);
	}

	/** Sets a value by path (immutable update). */
	setPath(path: string, value: unknown): void {
		const current = this.adapter.get();
		if (current === undefined) return;
		const updated = setByPath(current, path, value);
		this.adapter.set(updated);
	}

	/** Applies remote state with conflict resolution. */
	applyRemote(remoteState: T): void {
		const local = this.adapter.get();
		if (local === undefined) {
			this.adapter.set(remoteState);
		} else {
			const resolved = this.conflictResolver(local, remoteState);
			this.adapter.set(resolved);
		}
	}

	/** Subscribes to full state changes. */
	subscribe(listener: StateListener<T>): Unsubscribe {
		return this.adapter.subscribe(listener);
	}

	/** Subscribes to changes at a specific path. */
	subscribePath<V>(path: string, listener: StateListener<V>): Unsubscribe {
		const listeners =
			this.pathListeners.get(path) ?? new Set<StateListener<unknown>>();

		if (!this.pathListeners.has(path)) {
			this.pathListeners.set(path, listeners);
		}
		listeners.add(listener as StateListener<unknown>);

		const currentState = this.adapter.get();
		if (currentState !== undefined) {
			const value = getByPath<V>(currentState, path);
			if (value !== undefined) {
				listener(value);
			}
		}

		return () => {
			listeners.delete(listener as StateListener<unknown>);
		};
	}

	/** Clears all state and listeners. */
	clear(): void {
		this.adapter.clear();
		this.pathListeners.clear();
	}

	private notifyPathListeners(state: T): void {
		for (const [path, listeners] of this.pathListeners) {
			const value = getByPath(state, path);
			listeners.forEach((listener) => {
				listener(value);
			});
		}
	}
}
