import { JsonSerializer } from "@realtime-sdk/core";
import { beforeEach, describe, expect, it } from "vitest";
import { MockServerTransport } from "../transports";
import { RTServer } from "./RTServer";

describe("RTServer", () => {
  let transport: MockServerTransport;
  let server: RTServer;
  let serializer: JsonSerializer;

  beforeEach(() => {
    transport = new MockServerTransport();
    serializer = new JsonSerializer();
    server = new RTServer({
      transport: { driver: transport, serializer },
    });
  });

  it("registers channel handlers", () => {
    server.on("chat/:roomId", {
      init: async () => { },
    });

    // No error means success
    expect(true).toBe(true);
  });

  it("handles client connection", async () => {
    let connected = false;
    server = new RTServer({
      transport: { driver: transport },
      lifecycle: {
        onClientConnect: () => {
          connected = true;
        },
      },
    });

    await server.listen();
    transport.simulateConnection("client-1");

    expect(connected).toBe(true);
  });

  it("handles client disconnection", async () => {
    let disconnected = false;
    server = new RTServer({
      transport: { driver: transport },
      lifecycle: {
        onClientDisconnect: () => {
          disconnected = true;
        },
      },
    });

    await server.listen();
    transport.simulateConnection("client-1");
    transport.simulateDisconnect("client-1", "closed");

    expect(disconnected).toBe(true);
  });

  it("routes messages to matching handlers", async () => {
    let initCalled = false;
    let receivedParams: Record<string, string> = {};

    server.on("project/:projectId/workflow/:workflowId", {
      init: async (_msg, context) => {
        initCalled = true;
        receivedParams = context.params;
      },
    });

    await server.listen();
    transport.simulateConnection("client-1");

    const joinMessage = {
      type: "command",
      topic: "project/p1/workflow/w2",
      payload: { action: "join" },
      meta: { id: "1", traceId: "1", timestamp: Date.now(), source: "client" },
    };

    transport.simulateMessage("client-1", serializer.encode(joinMessage));

    // Allow async handler to complete
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(initCalled).toBe(true);
    expect(receivedParams).toEqual({ projectId: "p1", workflowId: "w2" });
  });

  it("sends reply to client", async () => {
    server.on("data/:id", {
      init: async (_msg, context) => {
        context.reply({ value: 42 });
      },
    });

    await server.listen();
    transport.simulateConnection("client-1");

    const joinMessage = {
      type: "command",
      topic: "data/123",
      payload: { action: "join" },
      meta: { id: "1", traceId: "1", timestamp: Date.now(), source: "client" },
    };

    transport.simulateMessage("client-1", serializer.encode(joinMessage));
    await new Promise((resolve) => setTimeout(resolve, 10));

    const sentMessages = transport.getSentMessages("client-1");
    expect(sentMessages.length).toBe(1);

    const response = serializer.decode(sentMessages[0].data as string);
    expect(response).toMatchObject({
      type: "snapshot",
      topic: "data/123",
      payload: { value: 42 },
    });
  });

  it("broadcasts to all subscribers", async () => {
    server.on("room/:roomId", {
      init: async () => { },
      update: async (_msg, context) => {
        context.broadcast({ updated: true });
      },
    });

    await server.listen();

    // Connect two clients
    transport.simulateConnection("client-1");
    transport.simulateConnection("client-2");

    // Both join the room
    const joinMessage = {
      type: "command",
      topic: "room/abc",
      payload: { action: "join" },
      meta: { id: "1", traceId: "1", timestamp: Date.now(), source: "client" },
    };

    transport.simulateMessage("client-1", serializer.encode(joinMessage));
    transport.simulateMessage("client-2", serializer.encode(joinMessage));
    await new Promise((resolve) => setTimeout(resolve, 10));

    transport.clearMessages();

    // Client 1 sends update
    const updateMessage = {
      type: "command",
      topic: "room/abc",
      payload: { path: "name", value: "test" },
      meta: { id: "2", traceId: "2", timestamp: Date.now(), source: "client" },
    };

    transport.simulateMessage("client-1", serializer.encode(updateMessage));
    await new Promise((resolve) => setTimeout(resolve, 10));

    // Both clients should receive the broadcast
    const client1Messages = transport.getSentMessages("client-1");
    const client2Messages = transport.getSentMessages("client-2");

    expect(client1Messages.length).toBe(1);
    expect(client2Messages.length).toBe(1);
  });
});
