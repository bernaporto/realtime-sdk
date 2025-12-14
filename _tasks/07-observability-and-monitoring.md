# Observability & Monitoring

## Task: Add Observability and Monitoring Hooks

**Description:**
Integrate logging, metrics, and tracing at transport, message, and connection levels. Support pluggable adapters (OpenTelemetry, Prometheus).

**Subtasks:**
- Add hooks for logging, metrics, and tracing in core and adapters.
- Implement pluggable observability adapters (OpenTelemetry, Prometheus).
- Expose health metrics (latency, error rates, reconnects, dropped messages).
- Document how to monitor and debug the system.

**Success Criteria:**
- Logs, metrics, and traces are generated for key events.
- Observability adapters can be swapped/configured.
- Health metrics are accessible and documented.
- All code is type-safe and documented.
