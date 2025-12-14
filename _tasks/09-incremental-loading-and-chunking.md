# Incremental Loading & Chunking

## Task: Support Incremental Data Loading and Chunking

**Description:**
Implement server-driven streaming, client-driven requests, and/or hybrid approaches for large data sets. Abstract chunking and pagination from the frontend.

**Subtasks:**
- Add server logic to stream data in chunks after handshake or on demand.
- Implement client requests for more data (e.g., loadMore message).
- Ensure server manages all pagination/cursor state.
- Document message flows and usage patterns.

**Success Criteria:**
- Large data sets are loaded incrementally without frontend managing pagination.
- Both push (server-driven) and pull (client-driven) flows are supported.
- All code is type-safe and documented.
