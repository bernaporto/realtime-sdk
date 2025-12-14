Purpose

Describe how initial state is delivered and hydrated in the realtime framework.

Sketch

- After the client establishes a connection (handshake) with the backend via RTClient, the backend immediately sends the initial state for all relevant paths/channels the client is authorized to access.
- When the client subscribes to a channel (e.g., via useChannel), the backend responds with the current state for that channel or the specific paths being watched.
- A dedicated message type (e.g., type: 'snapshot' or 'init') delivers the initial state payload, sent as the first message after subscription or handshake.
- If the UI needs data from multiple channels/paths, the backend can batch initial state messages to reduce latency and avoid race conditions.
- The RTClient exposes a way for components to know when the initial state is ready (e.g., a loading state or a promise that resolves when the snapshot arrives).
- Optimistic updates can be queued until the initial state is received, then reconciled if needed.
- On reconnect, the client should re-request the latest state to handle any missed updates during disconnection.

Example Flow

- Client connects → subscribes to channel(s) → backend sends initial state snapshot(s) → client hydrates local state/store → UI renders with data.

Rationale

This ensures the frontend always starts with a consistent, up-to-date view of the data graph, and the RTClient can manage state, updates, and optimistic changes seamlessly.
