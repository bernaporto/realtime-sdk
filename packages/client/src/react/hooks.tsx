import type { ConnectionState } from "@realtime-sdk/core";
import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
} from "react";
import type { ClientChannel, RTClient, RTClientStateConfig } from "../client";

// ============================================================================
// Connection Context
// ============================================================================

interface RTClientContextValue {
	client: RTClient;
}

const RTClientContext = createContext<RTClientContextValue | null>(null);

export interface RTClientProviderProps {
	client: RTClient;
	children: ReactNode;
}

/**
 * Provides the RTClient instance to the component tree.
 */
export function RTClientProvider({ client, children }: RTClientProviderProps) {
	const value = useMemo(() => ({ client }), [client]);
	return (
		<RTClientContext.Provider value={value}>
			{children}
		</RTClientContext.Provider>
	);
}

/**
 * Returns the RTClient instance from context.
 */
export function useRTClient(): RTClient {
	const context = useContext(RTClientContext);
	if (!context) {
		throw new Error("useRTClient must be used within an RTClientProvider");
	}
	return context.client;
}

// ============================================================================
// Connection Hooks
// ============================================================================

/**
 * Returns the current connection state and provides connect/disconnect methods.
 */
export function useConnection() {
	const client = useRTClient();
	const [state, setState] = useState<ConnectionState>(client.state);

	useEffect(() => {
		return client.onStateChange(setState);
	}, [client]);

	return {
		state,
		clientId: client.id,
		isConnected: state === "connected",
		isConnecting: state === "connecting",
		isReconnecting: state === "reconnecting",
		connect: () => client.connect(),
		disconnect: () => client.disconnect(),
	};
}

// ============================================================================
// Channel Hooks
// ============================================================================

/**
 * Creates or retrieves a channel and manages its lifecycle.
 */
export function useChannel<T = unknown>(
	topic: string,
	options?: { autoJoin?: boolean; stateConfig?: RTClientStateConfig<T> },
): ClientChannel<T> {
	const client = useRTClient();
	const { autoJoin = true, stateConfig } = options ?? {};

	const channel = useMemo(
		() => client.channel<T>(topic, stateConfig),
		[client, topic, stateConfig],
	);

	useEffect(() => {
		if (autoJoin && !channel.isJoined) {
			channel.join();
		}

		return () => {
			if (channel.isJoined) {
				channel.leave();
			}
		};
	}, [channel, autoJoin]);

	return channel;
}

/**
 * Subscribes to a specific path in the channel state.
 */
export function useChannelState<T, V = unknown>(
	channel: ClientChannel<T>,
	path?: string,
): V | undefined {
	const [value, setValue] = useState<V | undefined>(() => {
		if (path) {
			return channel.state.getPath<V>(path);
		}
		return channel.state.get() as V | undefined;
	});

	useLayoutEffect(() => {
		if (path) {
			// Subscribe to specific path
			return channel.state.subscribePath<V>(path, setValue);
		} else {
			// Subscribe to full state
			return channel.state.subscribe((state) => setValue(state as V | undefined));
		}
	}, [channel, path]);

	return value;
}

/**
 * Convenience hook that combines useChannel with state selection.
 */
export function useChannelWithState<T = unknown>(
	topic: string,
	options?: { autoJoin?: boolean; stateConfig?: RTClientStateConfig<T> },
) {
	const channel = useChannel<T>(topic, options);

	function useSelected<V = unknown>(path: string) {
		return useChannelState<T, V>(channel, path);
	}
	const useState = () => useChannelState<T, T>(channel);

	return {
		channel,
		/** Select a value from channel state by path. */
		useSelected,
		/** Get the full channel state. */
		useState,
	};
}

// ============================================================================
// Channel Context (for nested components)
// ============================================================================

interface ChannelContextValue<T = unknown> {
	channel: ClientChannel<T>;
}

// biome-ignore lint/suspicious/noExplicitAny: Context needs to accept any channel type
const ChannelContext = createContext<ChannelContextValue<any> | null>(null);

export interface ChannelProviderProps<T = unknown> {
	topic: string;
	stateConfig?: RTClientStateConfig<T>;
	autoJoin?: boolean;
	children: ReactNode;
}

/**
 * Provides a channel to nested components via context.
 */
export function ChannelProvider<T = unknown>({
	topic,
	stateConfig,
	autoJoin = true,
	children,
}: ChannelProviderProps<T>) {
	const channel = useChannel<T>(topic, { autoJoin, stateConfig });
	const value = useMemo(() => ({ channel }), [channel]);

	return (
		<ChannelContext.Provider value={value}>{children}</ChannelContext.Provider>
	);
}

/**
 * Returns the channel from the nearest ChannelProvider.
 */
export function useChannelContext<T = unknown>(): ClientChannel<T> {
	const context = useContext(ChannelContext);
	if (!context) {
		throw new Error("useChannelContext must be used within a ChannelProvider");
	}
	return context.channel as ClientChannel<T>;
}

/**
 * Selects a value from the channel state by path.
 * Must be used within a ChannelProvider.
 */
export function useSelected<V = unknown>(path: string): V | undefined {
	const channel = useChannelContext();
	return useChannelState<unknown, V>(channel, path);
}
