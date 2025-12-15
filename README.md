# Realtime SDK

A TypeScript-based realtime communication framework for building collaborative applications with bidirectional client-server communication over WebSockets.

## 🚀 Features

- **WebSocket Communication**: Full-duplex, low-latency communication between clients and servers
- **Type-Safe**: Built with TypeScript for excellent developer experience
- **Channel-Based**: Organize communication using topic-based channels with pattern matching
- **State Management**: Built-in client-side state synchronization with conflict resolution
- **Authentication**: JWT-based authentication with flexible token providers
- **React Integration**: First-class React hooks for seamless integration
- **Extensible**: Middleware system for custom message processing
- **Transport Agnostic**: Plugin architecture for different transport layers

## 📦 Packages

This monorepo contains three packages:

- **`@realtime-sdk/core`**: Core connection, channel, and message handling
- **`@realtime-sdk/client`**: Client SDK with React hooks and state management
- **`@realtime-sdk/server`**: Server SDK for Node.js applications

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│                 Application                 │
├─────────────────────────────────────────────┤
│              Client/Server SDK              │
├─────────────────────────────────────────────┤
│         Channels & State Management         │
├─────────────────────────────────────────────┤
│        Connection & Message Routing         │
├─────────────────────────────────────────────┤
│             Transport Layer (WS)            │
└─────────────────────────────────────────────┘
```

## 🔧 Quick Start

### Server Setup

```typescript
import { RTServer } from "@realtime-sdk/server";

// Create auth provider
const authProvider = new RTServer.JWTAuthProvider({ 
  secret: process.env.JWT_SECRET 
});

// Create transport with auth
const transport = new RTServer.WebSocketDriver({ 
  port: 8080,
  onAuth: RTServer.createAuthCallback(authProvider)
});

const server = new RTServer({
  transport: {
    driver: transport,
    serializer: new RTServer.JsonSerializer(),
  },
});

// Register channel handlers
server.on("room/:roomId", {
  init: async (_, context) => {
    const state = await loadRoomState(context.params.roomId);
    context.reply(state);
  },
  update: async (event, context) => {
    await saveUpdate(event.data);
    context.broadcast(event);
  },
});

await server.listen();
```

### Client Setup

```typescript
import { RTClient } from "@realtime-sdk/client";

const client = new RTClient({
  auth: {
    provider: new RTClient.JWTAuthProvider({ 
      token: () => getAuthToken(),
    }),
  },
  transport: {
    driver: new RTClient.WebSocketDriver({ 
      url: "wss://api.example.com/realtime" 
    }),
  },
});

await client.connect();

const channel = client.channel("room/123");
await channel.subscribe();

// Send messages
channel.send({ type: "update", data: { message: "Hello!" } });

// Listen for messages
channel.on("update", (event) => {
  console.log("Received:", event.data);
});
```

### React Integration

```tsx
import { useChannel, useChannelState } from "@realtime-sdk/client";

function ChatRoom({ roomId }) {
  const channel = useChannel(`room/${roomId}`);
  const messages = useChannelState(channel, "messages");

  const sendMessage = (text) => {
    channel.send({ 
      type: "update", 
      data: { path: "messages", value: [...messages, text] } 
    });
  };

  return (
    <div>
      {messages?.map((msg, i) => <div key={i}>{msg}</div>)}
      <button onClick={() => sendMessage("Hello")}>Send</button>
    </div>
  );
}
```

## 🔐 Authentication

The SDK supports JWT-based authentication with token validation at connection time:

**Client Side:**
```typescript
const client = new RTClient({
  auth: {
    provider: new RTClient.JWTAuthProvider({ 
      token: () => localStorage.getItem('jwt'),
      headerName: "Authorization",
      tokenPrefix: "Bearer "
    }),
  },
  // ...
});
```

**Server Side:**
```typescript
const authProvider = new RTServer.JWTAuthProvider({ 
  secret: process.env.JWT_SECRET,
  validate: async (token, secret) => {
    // Custom validation logic
    const payload = verifyJWT(token, secret);
    return { 
      valid: true, 
      userId: payload.sub 
    };
  }
});

const transport = new RTServer.WebSocketDriver({ 
  port: 8080,
  onAuth: RTServer.createAuthCallback(authProvider)
});
```

## 📚 Documentation

- [Setup Guide](./SETUP.md) - Development environment setup
- [Architecture Specs](./_specs/) - Detailed design documents
- [Examples](./_examples/) - Code examples for common use cases
- [Task Tracking](./_tasks/) - Implementation progress

## 🛠️ Development

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm -r build

# Run tests
pnpm -r test

# Lint code
pnpm -r lint

# Type check
pnpm -r typecheck
```

## 📋 Project Status

### ✅ Completed
- Core connection and channel system
- WebSocket transport (client & server)
- Message serialization and validation
- JWT authentication providers
- React hooks and state management
- Type-safe API design

### 🚧 In Progress
- Demo application
- Advanced state conflict resolution
- Reconnection strategies

### 📝 Planned
- OpenTelemetry instrumentation
- Horizontal scaling support
- Alternative transport layers (WebTransport, SSE)

## 🤝 Contributing

See [SETUP.md](./SETUP.md) for development setup instructions.

## 📄 License

ISC
