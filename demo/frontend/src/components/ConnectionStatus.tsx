import { useConnection } from "@realtime-sdk/client";

export function ConnectionStatus() {
  const { state, isConnected, connect, disconnect } = useConnection();

  return (
    <div className="connection-status">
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
