# Realtime SDK Demo

A collaborative todo list application demonstrating the Realtime SDK's capabilities.

## Features

- ✅ Real-time sync between multiple clients
- ✅ Channel-based communication with topic patterns
- ✅ React hooks integration (`useChannel`, `useChannelState`, `useConnection`)
- ✅ WebSocket-based bidirectional communication

## Getting Started

### 1. Build the SDK packages (from root)

```bash
pnpm build
```

### 2. Start the backend

```bash
cd demo/backend
pnpm dev
```

### 3. Start the frontend (in another terminal)

```bash
cd demo/frontend
pnpm dev
```

### 4. Open the app

Open http://localhost:3000 in multiple browser tabs to see real-time sync in action!

## Project Structure

```
demo/
├── backend/
│   └── src/
│       ├── index.ts         # Server entry point
│       ├── db.ts            # In-memory todo storage
│       └── handlers/
│           └── todos.ts     # Todo channel handlers
└── frontend/
    └── src/
        ├── main.tsx         # App entry
        ├── client.ts        # RTClient setup
        ├── App.tsx          # Main app with RTClientProvider
        └── components/
            ├── ConnectionStatus.tsx
            ├── TodoItem.tsx
            └── TodoList.tsx
```

## How It Works

1. **Backend** registers a channel handler for `todos/:listId`
2. **Frontend** connects and joins the `todos/main` channel
3. When a user adds/toggles/deletes a todo, the action is sent to the server
4. Server updates state and broadcasts to all connected clients
5. All clients receive the update and sync their UI
