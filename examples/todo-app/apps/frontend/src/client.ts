import RTClient, { JsonSerializer, WebSocketDriver, InMemoryStateAdapter, ConflictResolution } from "@realtime-sdk/client";

export const client = new RTClient({
  transport: {
    driver: new WebSocketDriver({ url: "ws://localhost:8080" }),
    serializer: new JsonSerializer(),
  },
  state: {
    adapter: new InMemoryStateAdapter(),
    conflictResolution: ConflictResolution.LastWriteWins,
  },
  lifecycle: {
    onError: (error: Error) => {
      console.error("RTClient error:", error);
    },
  },
});
