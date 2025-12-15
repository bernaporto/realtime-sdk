import RTServer, { JsonSerializer, JWTAuthProvider, WebSocketServerDriver } from "realtime-sdk/server";
import { db } from "./database";

/* BACKEND */
const server = new RTServer({
	auth: {
		provider: new JWTAuthProvider({ secret: "your-secret" }),
		// ...other auth options
	},
	transport: {
		driver: new WebSocketServerDriver({ port: 8080 }),
		serializer: new JsonSerializer(),
		// ...other transport options
	},
	lifecycle: {
		onClientConnect: (connectionId) => {
			/* custom logic */
		},
		onClientDisconnect: (connectionId, reason) => {
			/* custom logic */
		},
		onError: (error, context) => {
			/* custom logic */
		},
		// ...other lifecycle handlers
	},
	// instrumentation: { ... } // Not yet implemented
});

server.on("project/:projectId/workflow/:workflowId/tool/:toolId", {
	init: async (_, context) => {
		const { projectId, workflowId, toolId } = context.params;

		// Fetch initial state from database or other source
		const result = await db.getToolState(projectId, workflowId, toolId);

		if (!result.success) {
			// Only send error to the requesting client
			context.replyError({
				message: "Failed to load tool state",
				cause: result.error,
			});
		} else {
			// Only reply to the requesting client
			context.reply(result.data);
		}
	},
	update: async (message, context) => {
		const { projectId, workflowId, toolId } = context.params;
		const { path, value } = message.payload;

		const result = await db.updateToolState(
			projectId,
			workflowId,
			toolId,
			path,
			value,
		);

		if (!result.success) {
			// Only send error to the requesting client
			context.replyError({
				message: "Failed to update tool state",
				cause: result.error,
			});
		} else {
			// Broadcast update to all clients on the channel
			context.broadcast(result.data);
		}
	},
	leave: async (message, context) => {
		// Optional: handle client leaving the channel
	},
	// ...add more event handlers as needed
});

// Start the server
server.listen().then(() => {
	console.log("Server listening on port 8080");
});
