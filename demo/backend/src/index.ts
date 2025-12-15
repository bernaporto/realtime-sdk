import RTServer, { JsonSerializer, WebSocketServerDriver } from "@realtime-sdk/server";
import { todoHandlers } from "./handlers/todos";

const PORT = 8080;

const server = new RTServer({
  transport: {
    driver: new WebSocketServerDriver({ port: PORT }),
    serializer: new JsonSerializer(),
  },
  lifecycle: {
    onClientConnect: (connectionId) => {
      console.log(`Client connected: ${connectionId}`);
    },
    onClientDisconnect: (connectionId, reason) => {
      console.log(`Client disconnected: ${connectionId} - ${reason}`);
    },
    onError: (error, context) => {
      console.error(`Error for ${context?.connectionId}:`, error);
    },
  },
});

// Register todo channel handlers
server.on("todos/:listId", todoHandlers);

// Start the server
server.listen().then(() => {
  console.log(`🚀 Realtime server listening on port ${PORT}`);
});
