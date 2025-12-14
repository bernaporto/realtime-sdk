Purpose

Security model and auth considerations.

Sketch

- Authentication: token-based (JWT or opaque tokens) with short TTLs and refresh flow.
- Authorization: server-side enforcement with scoped permissions per channel/topic and attribute-level checks.
- Transport security: TLS mandatory; validate origins for browser transports and use CORS policies.
- Message-level security: optional message signing and encryption for high-security use-cases.
- Rate limiting and abuse control: per-connection and per-channel quotas with graceful degradation.

Central technology suggestions

- JWT for access tokens (with JWKS for key rotation), OAuth2 for user flows.
- Use mTLS or API keys for server-to-server connections where possible.
