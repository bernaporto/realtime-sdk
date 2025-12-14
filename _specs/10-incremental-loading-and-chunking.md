Purpose

Describe strategies for incremental data loading and chunking in the realtime framework, focusing on minimizing frontend complexity.

Strategy Options

1. Server-Driven Streaming (Push Model)
- After handshake, the server streams data in multiple messages (chunks) until the initial or requested data set is complete.
- The client processes and renders each chunk as it arrives.
- The server manages cursors, offsets, or pagination metadata internally, abstracting these details from the frontend.
- Best for large initial loads or when the server can optimize chunking.

2. Client-Driven Requests (Pull Model)
- The client can request more data (e.g., via a `loadMore` message), but only needs to specify what logical data it needs (e.g., a path or section).
- The server handles all pagination/cursor logic and returns the next chunk, keeping the protocol simple for the client.
- Useful for infinite scroll, tab switching, or on-demand expansion.

3. Hybrid Approach
- The server streams initial data in chunks after handshake.
- The client can request more data as needed, but the server still manages all pagination/cursor state.
- The protocol supports both unsolicited data chunks (from server) and explicit logical requests (from client), but the client never manages low-level pagination state.

Rationale

- The RTClient and protocol should abstract away pagination, cursors, and chunking from the frontend. The client only declares what data it needs; the server handles the rest.
- This keeps the frontend simple, reduces coupling, and allows backend optimizations without changing client logic.

Example Message Flow

- Client connects → server streams initial data chunks → client renders as chunks arrive.
- Client requests more data for a section → server sends next chunk(s), managing all metadata.
