import RTClient, { JsonSerializer, WebSocketDriver, InMemoryStateAdapter, ConflictResolution } from "@realtime-sdk/client";

export const client = new RTClient({
  transport: {
    driver: new WebSocketDriver({ url: "ws://localhost:8081" }),
    serializer: new JsonSerializer(),
  },
  state: {
    // Pass the constructor, not an instance - each channel gets its own adapter
    adapterFactory: InMemoryStateAdapter,
    conflictResolution: ConflictResolution.LastWriteWins,
  },
  lifecycle: {
    onError: (error: Error) => {
      console.error("RTClient error:", error);
    },
  },
});
