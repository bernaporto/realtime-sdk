import { RTClientProvider, useConnection } from "@realtime-sdk/client";
import { useEffect, useRef, useState } from "react";
import { client } from "./client";
import { ProjectProvider } from "./context/ProjectContext";
import { Header, Board } from "./components";

function AppContent() {
  const { isConnected, isConnecting } = useConnection();

  if (isConnecting) {
    return <div className="loading">Connecting to server...</div>;
  }

  if (!isConnected) {
    return <div className="loading">Disconnected. Attempting to reconnect...</div>;
  }

  return (
    <ProjectProvider projectId="demo-project">
      <Header />
      <main className="main">
        <Board />
      </main>
      <footer className="footer">
        <p>Drag tasks between columns • Open in multiple tabs to see real-time sync</p>
      </footer>
    </ProjectProvider>
  );
}

export function App() {
  const [ready, setReady] = useState(false);
  const connectingRef = useRef(false);

  useEffect(() => {
    if (connectingRef.current) return;
    connectingRef.current = true;

    client.connect().then(() => {
      setReady(true);
    }).catch((err) => {
      console.error("Failed to connect:", err);
      connectingRef.current = false;
    });
  }, []);

  return (
    <RTClientProvider client={client}>
      <div className="app">
        {ready ? <AppContent /> : <div className="loading">Initializing...</div>}
      </div>
    </RTClientProvider>
  );
}
