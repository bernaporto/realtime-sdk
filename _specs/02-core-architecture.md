Purpose

High-level decomposition of the runtime and responsibilities.

Sketch

- Core runtime: a small TypeScript library exposing well-documented primitives: Connection, Channel/Topic, Presence, PubSub, RequestResponse, StateSync.
- Adapters: transport adapters implement a narrow interface (send, receive, open, close, ping) allowing pluggable transports.
- Serializers: pluggable serializer layer (JSON, CBOR, Protobuf) to optimize payload size and validation.
- Middleware: chainable interceptors for logging, auth, metrics, transformation.
- Storage adapters: optional persistence layer for offline or message replay (IndexedDB, localStorage, or in-memory).

Key decisions

- Keep core decoupled from browser APIs; provide small browser and Node wrappers.
- Provide a defined lifecycle and backoff strategy in core; let adapters handle transport specifics.

Central technologies (concept-level)

- TypeScript for core; publish as ESM and UMD bundles.
- IndexedDB for client-side persistence; Redis or Kafka for server-side message broker (suggested, optional).
