# Todo App Example

A collaborative todo list application demonstrating the Realtime SDK's capabilities.

## Features

- ✅ Real-time sync between multiple clients
- ✅ Channel-based communication with topic patterns
- ✅ React hooks integration (`useChannel`, `useChannelState`, `useConnection`)
- ✅ WebSocket-based bidirectional communication
- ✅ User identification in the UI

## Getting Started

### Option 1: From the monorepo root

```bash
# Build SDK packages first
pnpm build

# Start both backend and frontend
pnpm example:todo

# Or start them separately:
pnpm example:todo:backend
pnpm example:todo:frontend
```

### Option 2: From this directory

```bash
# Install dependencies
pnpm install

# Start both services
pnpm dev

# Or start them separately:
pnpm dev:backend
pnpm dev:frontend
```

### Open the app

Open http://localhost:3000 in multiple browser tabs to see real-time sync in action!

## Project Structure

```
todo-app/
├── package.json             # Example root with dev scripts
├── apps/
│   ├── backend/
│   │   └── src/
│   │       ├── index.ts     # Server entry point
│   │       ├── db.ts        # In-memory todo storage
│   │       └── handlers/
│   │           └── todos.ts # Todo channel handlers
│   └── frontend/
│       └── src/
│           ├── main.tsx     # App entry
│           ├── client.ts    # RTClient setup
│           ├── App.tsx      # Main component with connection
│           └── components/
│               ├── TodoList.tsx
│               ├── TodoItem.tsx
│               └── ConnectionStatus.tsx
```

## How It Works

### Backend

The server registers a channel handler for the topic pattern `todos/:listId`:

```typescript
server.on("todos/:listId", {
  init: async (_, context) => {
    // Send initial state when client joins
    const state = db.getTodos(context.params.listId);
    context.reply(state);
  },
  update: async (message, context) => {
    // Handle add/toggle/delete actions
    // Broadcast changes to all subscribers
    context.broadcast({ action: "added", todo });
  },
});
```

### Frontend

The React app connects to the server and subscribes to channels:

```tsx
// Establish connection on mount
useEffect(() => {
  client.connect();
}, []);

// Subscribe to a channel
const channel = useChannel("todos/main");
const state = useChannelState(channel);

// Publish events
channel.publish({ action: "add", text: "New todo" });
```

## Key Concepts Demonstrated

1. **Channel Topics with Parameters**: `todos/:listId` pattern matching
2. **Connection Lifecycle**: Connect before using channels
3. **State Synchronization**: Initial snapshot + incremental updates
4. **Broadcasting**: Server broadcasts to all channel subscribers
5. **React Integration**: Hooks for channels and state management
