Purpose

Transport strategy and pluggable adapters.

Sketch

- Design a small Transport interface: open(), close(), send(Message), onMessage(callback), onClose(), onOpen(), ping().
- Provide reference adapters: WebSocket (browser + Node), WebTransport, gRPC-Web, Server-Sent Events, and a polling/fallback adapter.
- Automatic negotiation: the client attempts transports in order of capability and falls back gracefully.
- Multiplexing: allow multiple logical channels over a single transport connection.

Tradeoffs

- WebTransport offers lower latency and UDP-like features but has limited browser support; WebSocket is universally supported.
- gRPC‑Web yields strong typing and binary transport for structured APIs but adds complexity to setup.

Central technology suggestions

- WebSocket (native) and WebTransport (experimental) adapters.
- HTTP/2 + gRPC‑Web for typed RPC scenarios.
- Use Protobuf or CBOR for binary serialization when low latency/size matters.
