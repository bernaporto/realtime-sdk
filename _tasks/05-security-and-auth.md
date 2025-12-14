# Security & Auth

## Task: Implement Authentication and Authorization

**Description:**
Add token-based authentication (JWT) and server-side authorization with scoped permissions. Enforce TLS and CORS for browser transports.

**Subtasks:**
- Integrate JWT authentication in both client and server.
- Implement permission checks per channel/topic on the server.
- Enforce TLS for all connections (document for local dev).
- Add CORS validation for browser clients.

**Success Criteria:**
- Only authenticated clients can connect and subscribe.
- Unauthorized access to channels/topics is denied.
- TLS and CORS are enforced/documented.
- All code is type-safe and documented.
