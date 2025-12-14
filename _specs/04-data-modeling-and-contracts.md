Purpose

How to model messages, events, and state contracts.

Sketch

- Canonical types: Event (topic, payload, meta), Command (target, payload, id), Query (payload, responseId), and Snapshot/State.
- A lightweight schema definition: support JSON Schema for ease of use and Protobuf for high-performance scenarios.
- Versioning: include schema version in messages and offer transformation middleware for migration.
- Event envelopes: include metadata (trace id, timestamp, source, QoS flags) in every message for observability and idempotency.

Central technology suggestions

- JSON Schema for developer ergonomics; Protocol Buffers for performance and strongly typed APIs.
- Use OpenAPI/AsyncAPI to document channel-based and event-driven APIs.
