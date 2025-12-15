import { describe, expect, it } from "vitest";
import {
  isCommand,
  isError,
  isEvent,
  isMessageEnvelope,
  isQuery,
  isReply,
  isSnapshot,
  MessageFactory,
} from "./MessageFactory";

describe("MessageFactory", () => {
  const factory = new MessageFactory({ source: "test-client", version: 1 });

  it("creates events with proper metadata", () => {
    const event = factory.event("chat.message", { text: "hello" });

    expect(event.type).toBe("event");
    expect(event.topic).toBe("chat.message");
    expect(event.payload).toEqual({ text: "hello" });
    expect(event.meta.source).toBe("test-client");
    expect(event.meta.version).toBe(1);
    expect(event.meta.id).toBeDefined();
    expect(event.meta.traceId).toBeDefined();
    expect(event.meta.timestamp).toBeGreaterThan(0);
  });

  it("creates commands", () => {
    const command = factory.command("user.update", { name: "John" });

    expect(command.type).toBe("command");
    expect(command.topic).toBe("user.update");
    expect(command.payload).toEqual({ name: "John" });
  });

  it("creates queries with responseId", () => {
    const query = factory.query("user.get", { id: "123" });

    expect(query.type).toBe("query");
    expect(query.responseId).toBeDefined();
  });

  it("creates snapshots", () => {
    const snapshot = factory.snapshot("state.init", { count: 0 });

    expect(snapshot.type).toBe("snapshot");
    expect(snapshot.payload).toEqual({ count: 0 });
  });

  it("creates replies with replyTo", () => {
    const reply = factory.reply("user.get", { name: "John" }, "query-123");

    expect(reply.type).toBe("reply");
    expect(reply.replyTo).toBe("query-123");
  });

  it("creates error messages", () => {
    const error = factory.error("user.get", "Not found", {
      code: "NOT_FOUND",
      replyTo: "query-123",
    });

    expect(error.type).toBe("error");
    expect(error.payload.message).toBe("Not found");
    expect(error.payload.code).toBe("NOT_FOUND");
    expect(error.replyTo).toBe("query-123");
  });

  it("allows overriding metadata", () => {
    const event = factory.event("test", {}, { traceId: "custom-trace" });

    expect(event.meta.traceId).toBe("custom-trace");
  });
});

describe("Type Guards", () => {
  const factory = new MessageFactory({ source: "test" });

  it("isMessageEnvelope validates message structure", () => {
    expect(isMessageEnvelope(factory.event("test", {}))).toBe(true);
    expect(isMessageEnvelope(null)).toBe(false);
    expect(isMessageEnvelope({})).toBe(false);
    expect(isMessageEnvelope({ type: "event" })).toBe(false);
  });

  it("type guards correctly identify message types", () => {
    const event = factory.event("test", {});
    const command = factory.command("test", {});
    const query = factory.query("test", {});
    const snapshot = factory.snapshot("test", {});
    const reply = factory.reply("test", {}, "123");
    const error = factory.error("test", "error");

    expect(isEvent(event)).toBe(true);
    expect(isCommand(event)).toBe(false);

    expect(isCommand(command)).toBe(true);
    expect(isQuery(query)).toBe(true);
    expect(isSnapshot(snapshot)).toBe(true);
    expect(isReply(reply)).toBe(true);
    expect(isError(error)).toBe(true);
  });
});
