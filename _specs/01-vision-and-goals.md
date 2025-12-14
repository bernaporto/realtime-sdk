Purpose

A concise statement of the library's intent and non-goals.

Sketch

- Provide a small, transport-agnostic TypeScript core that enables reactive, realtime communication between clients and services.
- Focus on clear contracts (events/commands/queries) and extensible adapters so the same app logic works over WebSocket, WebTransport, gRPC‑Web, SSE, or polling.
- Non-goal: ship opinionated UI components or tie the library to a specific backend framework.

Key properties

- Transport-agnostic core API (subscribe/publish, presence, request-response, history, and state sync).
- Minimal runtime footprint and explicit lifecycle (connect, disconnect, backoff).
- Clear upgrade path for features like conflict resolution (CRDTs/OT), access control, and offline-first syncing.

Central technology suggestions (concept-level)

- Protocols: WebSocket, WebTransport, HTTP/2 (gRPC‑Web) as optional transports.
- Data contracts: JSON Schema or Protocol Buffers for contract definition.
- Delivery guarantees: configurable QoS semantics (at-most-once, at-least-once, exactly-once semantics are documented as options).
