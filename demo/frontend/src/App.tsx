import { RTClientProvider, useConnection } from "@realtime-sdk/client";
import { useEffect, useRef, useState } from "react";
import { client } from "./client";
import { ConnectionStatus } from "./components/ConnectionStatus";
import { TodoList } from "./components/TodoList";

function AppContent() {
  const { isConnected, isConnecting } = useConnection();

  if (isConnecting) {
    return <div className="loading">Connecting...</div>;
  }

  if (!isConnected) {
    return <div className="loading">Disconnected. Reconnecting...</div>;
  }

  return (
    <>
      <header>
        <h1>Realtime Todo Demo</h1>
        <ConnectionStatus />
      </header>
      
      <main>
        <TodoList listId="main" />
      </main>
      
      <footer>
        <p>Open this app in multiple tabs to see real-time sync!</p>
      </footer>
    </>
  );
}

export function App() {
  const [ready, setReady] = useState(false);
  const connectingRef = useRef(false);

  useEffect(() => {
    // Prevent double-connection in React Strict Mode
    if (connectingRef.current) return;
    connectingRef.current = true;

    client.connect().then(() => {
      setReady(true);
    }).catch((err) => {
      console.error("Failed to connect:", err);
      connectingRef.current = false;
    });

    // Don't disconnect on cleanup in dev - let the client manage reconnection
    // In production, you might want different behavior
  }, []);

  return (
    <RTClientProvider client={client}>
      <div className="app">
        {ready ? <AppContent /> : <div className="loading">Initializing...</div>}
      </div>
    </RTClientProvider>
  );
}
