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
		conflictResolution: ConflictResolution.LastWriteWins(),
		// ...other state options
	},
});

/* workflow/context/tool.context.tsx */
const ToolContext = React.createContext(null);

export const ToolProvider = ({ children }) => {
	const channel = client.useChannel(
		`project/${projectId}/workflow/${workflowId}/tool/${toolId}`,
	);

	return (
		<ToolContext.Provider value={{ channel }}>{children}</ToolContext.Provider>
	);
};

export const useToolContext = () => {
	return React.useContext(ToolContext);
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
export const Component = ({ path }) => {
	const { channel } = useToolContext();
	// path: `{artifactType}.{artifactId}.{deep}.{path}.{to}.{property}`
	const value = channel.state.useSelected(path);

	const handleChange = (next) => {
		channel.sendUpdate({ path, value: next });
	};

	return (
		<input value={value || ""} onChange={(e) => handleChange(e.target.value)} />
	);
};
