import { useConnection } from "@realtime-sdk/client";

export function Header() {
  const { state, clientId, isConnected, disconnect, connect } = useConnection();
  const shortId = clientId ? clientId.slice(0, 8) : "---";

  return (
    <header className="header">
      <div className="header-left">
        <h1>📋 Project Board</h1>
        <span className="project-name">Demo Project</span>
      </div>
      <div className="header-right">
        <span className="user-id" title={clientId}>
          👤 {shortId}
        </span>
        <span className={`status-indicator ${state}`} />
        <span className="status-text">{state}</span>
        {isConnected ? (
          <button onClick={disconnect} className="btn-small">Disconnect</button>
        ) : (
          <button onClick={connect} className="btn-small">Connect</button>
        )}
      </div>
    </header>
  );
}
