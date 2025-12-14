import { RTServer } from 'realtime-sdk/server';
import { db } from './database';

/* BACKEND */
const server = new RTServer({
  auth: {
    provider: new RTServer.JWTAuthProvider({ token }),
    // ...other auth options
  },
  transport: {
    driver: new RTServer.WebSocketDriver({ port: 8080 }),
    serializer: new RTServer.JsonSerializer(),
    // ...other transport options
  },
  lifecycle: {
    onError: (error, context) => { /* custom logic */ },
    // ...other lifecycle handlers
  },
  instrumentation: {
    adapter: new OpenTelemetryAdapter(),
    // ...other instrumentation options
  },
  // ...other top-level options
});

server.on('project/:projectId/workflow/:workflowId/tool/:toolId', {
  init: async (_, context) => {
    const { projectId, workflowId, toolId } = context.params;

    // Fetch initial state from database or other source
    const result = await db.getToolState(projectId, workflowId, toolId);

    if (!result.success) {
      // Only send error to the requesting client
      context.replyError({
        message: 'Failed to load tool state',
        cause: result.error,
      });
    } else {
      // Only reply to the requesting client
      context.reply(result.data);
    }

  },
  update: async (event, context) => {
    const { projectId, workflowId, toolId } = context.params;
    
    const result = await db.updateToolState(
      projectId,
      workflowId,
      toolId,
      event.data.path,
      event.data.value
    );

    if (!result.success) {
      // Only send error to the requesting client
      context.replyError({
        message: 'Failed to update tool state',
        cause: result.error,
      });
    } else {
      // Broadcast update to all clients on the channel
      context.broadcast({ ...event, data: result.data });
    }

  },
  // ...add more event handlers as needed
});