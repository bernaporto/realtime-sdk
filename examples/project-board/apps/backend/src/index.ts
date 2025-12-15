import RTServer, { JsonSerializer, WebSocketServerDriver } from "@realtime-sdk/server";
import { taskHandlers, commentHandlers, memberHandlers } from "./handlers";

const PORT = 8081; // Different port from todo-app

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

// Register channel handlers for different entity types
// This demonstrates the multi-channel pattern

// Tasks channel - handles task CRUD operations
server.on("project/:projectId/tasks", taskHandlers);

// Comments channel - handles comment operations
server.on("project/:projectId/comments", commentHandlers);

// Members channel - handles member lookups (read-only in this demo)
server.on("project/:projectId/members", memberHandlers);

// Start the server
server.listen().then(() => {
  console.log(`🚀 Project Board server listening on port ${PORT}`);
  console.log(`
  Channels:
    - project/:projectId/tasks    (Task management)
    - project/:projectId/comments (Comment threads)
    - project/:projectId/members  (Team members)
  `);
});
