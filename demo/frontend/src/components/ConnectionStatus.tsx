import { useConnection } from "@realtime-sdk/client";

export function ConnectionStatus() {
  const { state, clientId, isConnected, connect, disconnect } = useConnection();

  // Show a shortened version of the client ID
  const shortId = clientId ? clientId.slice(0, 8) : "---";

  return (
    <div className="connection-status">
      <span className="user-id" title={clientId}>
        👤 {shortId}
      </span>
      <span className={`status-indicator ${state}`} />
      <span className="status-text">{state}</span>
      {isConnected ? (
        <button onClick={disconnect}>Disconnect</button>
      ) : (
        <button onClick={connect}>Connect</button>
      )}
    </div>
  );
}
