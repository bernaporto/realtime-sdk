# Data Modeling & Contracts

## Task: Define Message Types and Schema Support

**Description:**
Establish canonical message types (Event, Command, Query, Snapshot/State) and support for JSON Schema and Protobuf. Include versioning and metadata in messages.

**Subtasks:**
- Define TypeScript types/interfaces for all message types.
- Add support for attaching metadata (trace id, timestamp, etc.).
- Implement schema validation using JSON Schema (Protobuf optional).
- Add version field to all messages.

**Success Criteria:**
- All messages conform to defined types and include metadata.
- Schema validation works for incoming/outgoing messages.
- Versioning is present and documented.
- All code is type-safe and documented.
