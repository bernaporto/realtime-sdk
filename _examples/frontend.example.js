/* FRONTEND */

/* client.ts */
import RTClient, { ConflictResolution, InMemoryStateAdapter, JsonSerializer, JWTAuthProvider, WebSocketDriver } from "realtime-sdk/client";

export const client = new RTClient({
	auth: {
		provider: new JWTAuthProvider({ token }),
		// ...other auth options
	},
	transport: {
		driver: new WebSocketDriver({ url: "wss://..." }),
		serializer: new JsonSerializer(),
		// ...other transport options
	},
	lifecycle: {
		onError: (error) => {
			/* custom logic */
		},
		// ...other lifecycle handlers
	},
	state: {
		adapter: new InMemoryStateAdapter(),
		conflictResolution: ConflictResolution.LastWriteWins,
		// ...other state options
	},
});

/* app.tsx */
import { RTClientProvider } from "realtime-sdk/client";
import { client } from "./client";

export const App = ({ children }) => {
	return (
		<RTClientProvider client={client}>
			{children}
		</RTClientProvider>
	);
};

/* workflow/context/tool.context.tsx */
import { ChannelProvider, useChannelContext, useSelected } from "realtime-sdk/client";

export const ToolProvider = ({ projectId, workflowId, toolId, children }) => {
	return (
		<ChannelProvider topic={`project/${projectId}/workflow/${workflowId}/tool/${toolId}`}>
			{children}
		</ChannelProvider>
	);
};

export const useToolChannel = () => {
	return useChannelContext();
};

/* workflow/page/tool.page.tsx */
export const ToolPage = () => {
	const { projectId, workflowId, toolId } = useParams();

	return (
		<ToolProvider projectId={projectId} workflowId={workflowId} toolId={toolId}>
			<ToolContent />
		</ToolProvider>
	);
};

/* workflow/components/some-component.tsx */
import { useSelected, useChannelContext } from "realtime-sdk/client";

export const Component = ({ path }) => {
	const channel = useChannelContext();
	// path: `{artifactType}.{artifactId}.{deep}.{path}.{to}.{property}`
	const value = useSelected(path);

	const handleChange = (next) => {
		channel.sendUpdate({ path, value: next });
	};

	return (
		<input value={value || ""} onChange={(e) => handleChange(e.target.value)} />
	);
};
