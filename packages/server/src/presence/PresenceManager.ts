import type { PresenceMember } from "@realtime-sdk/core";

/**
 * Manages presence state for all topics.
 * Tracks which clients are present in each topic and their associated data.
 */
export class PresenceManager {
  // topic -> clientId -> PresenceMember
  private presence = new Map<string, Map<string, PresenceMember>>();

  /**
   * Adds or updates a client's presence in a topic.
   */
  enter<T = unknown>(
    topic: string,
    clientId: string,
    data?: T,
  ): PresenceMember<T> {
    let topicPresence = this.presence.get(topic);
    if (!topicPresence) {
      topicPresence = new Map();
      this.presence.set(topic, topicPresence);
    }

    const now = Date.now();
    const existing = topicPresence.get(clientId);

    const member: PresenceMember<T> = {
      clientId,
      data,
      enteredAt: existing?.enteredAt ?? now,
      updatedAt: now,
    };

    topicPresence.set(clientId, member);
    return member;
  }

  /**
   * Removes a client's presence from a topic.
   */
  leave(topic: string, clientId: string): PresenceMember | undefined {
    const topicPresence = this.presence.get(topic);
    if (!topicPresence) return undefined;

    const member = topicPresence.get(clientId);
    topicPresence.delete(clientId);

    // Clean up empty topics
    if (topicPresence.size === 0) {
      this.presence.delete(topic);
    }

    return member;
  }

  /**
   * Updates a client's presence data in a topic.
   */
  update<T = unknown>(
    topic: string,
    clientId: string,
    data: T,
  ): PresenceMember<T> | undefined {
    const topicPresence = this.presence.get(topic);
    if (!topicPresence) return undefined;

    const existing = topicPresence.get(clientId);
    if (!existing) return undefined;

    const member: PresenceMember<T> = {
      clientId,
      data,
      enteredAt: existing.enteredAt,
      updatedAt: Date.now(),
    };

    topicPresence.set(clientId, member);
    return member;
  }

  /**
   * Gets all members present in a topic.
   */
  getMembers<T = unknown>(topic: string): PresenceMember<T>[] {
    const topicPresence = this.presence.get(topic);
    if (!topicPresence) return [];
    return Array.from(topicPresence.values()) as PresenceMember<T>[];
  }

  /**
   * Gets a specific member's presence in a topic.
   */
  getMember<T = unknown>(
    topic: string,
    clientId: string,
  ): PresenceMember<T> | undefined {
    return this.presence.get(topic)?.get(clientId) as
      | PresenceMember<T>
      | undefined;
  }

  /**
   * Checks if a client is present in a topic.
   */
  isPresent(topic: string, clientId: string): boolean {
    return this.presence.get(topic)?.has(clientId) ?? false;
  }

  /**
   * Removes a client from all topics (e.g., on disconnect).
   * Returns an array of topics the client was removed from.
   */
  leaveAll(clientId: string): { topic: string; member: PresenceMember }[] {
    const removed: { topic: string; member: PresenceMember }[] = [];

    for (const [topic, topicPresence] of this.presence) {
      const member = topicPresence.get(clientId);
      if (member) {
        topicPresence.delete(clientId);
        removed.push({ topic, member });

        // Clean up empty topics
        if (topicPresence.size === 0) {
          this.presence.delete(topic);
        }
      }
    }

    return removed;
  }

  /**
   * Gets the count of members in a topic.
   */
  count(topic: string): number {
    return this.presence.get(topic)?.size ?? 0;
  }

  /**
   * Clears all presence data.
   */
  clear(): void {
    this.presence.clear();
  }
}
