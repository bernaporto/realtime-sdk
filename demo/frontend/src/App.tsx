import { RTClientProvider } from "@realtime-sdk/client";
import { client } from "./client";
import { ConnectionStatus } from "./components/ConnectionStatus";
import { TodoList } from "./components/TodoList";

export function App() {
  return (
    <RTClientProvider client={client}>
      <div className="app">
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
      </div>
    </RTClientProvider>
  );
}
