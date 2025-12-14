# Core Architecture

## Task: Implement the Core Runtime

**Description:**
Build the TypeScript core exposing primitives: Connection, Channel/Topic, Presence, PubSub, RequestResponse, StateSync. Design for transport and serializer pluggability.

**Subtasks:**
- Define TypeScript interfaces for core primitives.
- Implement a minimal Connection and Channel class.
- Add support for registering transport and serializer adapters.
- Expose a clear lifecycle (connect, disconnect, backoff).

**Success Criteria:**
- Core can connect/disconnect using a mock transport.
- Channels can be created and messages sent/received.
- Adapters can be registered and swapped without code changes.
- All code is type-safe and documented.
