import type { ChannelOptions } from "../types/channel";
import type { Message } from "../types/message";
import { Channel } from "./Channel";

interface ChannelRegistryDeps {
	send: (message: Message) => void;
	connectionId: string;
}

/**
 * Manages multiple channels over a single connection.
 */
export class ChannelRegistry {
	private channels = new Map<string, Channel>();
	private deps: ChannelRegistryDeps;

	constructor(deps: ChannelRegistryDeps) {
		this.deps = deps;
	}

	/** Gets or creates a channel for the given topic. */
	channel(topic: string, options?: ChannelOptions): Channel {
		let channel = this.channels.get(topic);

		if (!channel) {
			channel = new Channel(topic, this.deps, options);
			this.channels.set(topic, channel);
		}

		return channel;
	}

	/** Returns an existing channel or undefined. */
	get(topic: string): Channel | undefined {
		return this.channels.get(topic);
	}

	/** Removes a channel from the registry. */
	remove(topic: string): boolean {
		const channel = this.channels.get(topic);
		if (channel) {
			channel.leave();
			this.channels.delete(topic);
			return true;
		}
		return false;
	}

	/** Returns all active channels. */
	all(): Channel[] {
		return Array.from(this.channels.values());
	}

	/** Clears all channels. */
	clear(): void {
		for (const channel of this.channels.values()) {
			channel.leave();
		}
		this.channels.clear();
	}

	/** Routes a message to the appropriate channel. */
	routeMessage(topic: string, message: Message): void {
		const channel = this.channels.get(topic);
		console.log(
			`[ChannelRegistry] Routing message to topic="${topic}", channel found: ${!!channel}`,
		);
		if (channel) {
			channel.handleMessage(message);
		}
	}
}
