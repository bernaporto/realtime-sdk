# Transport Layer

## Task: Implement Pluggable Transport Adapters

**Description:**
Create a minimal Transport interface and provide a WebSocket adapter. Support for future adapters (WebTransport, gRPC-Web, SSE, polling).

**Subtasks:**
- Define the Transport interface (open, close, send, onMessage, etc.).
- Implement a WebSocketTransport adapter for browser and Node.
- Add logic for automatic transport negotiation and fallback.
- Support multiplexing multiple channels over one connection.

**Success Criteria:**
- WebSocket transport works in both browser and Node.
- Transports can be swapped with no changes to core logic.
- Multiple channels can share a single connection.
- All code is type-safe and documented.
