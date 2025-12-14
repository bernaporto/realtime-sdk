Purpose

Observability and monitoring for production readiness.

Sketch

- Built-in hooks for logging, metrics, and tracing at the transport, message, and connection levels.
- Pluggable observability adapters: support for OpenTelemetry, Prometheus, and custom log sinks.
- Expose connection and channel health metrics (latency, error rates, reconnects, dropped messages).
- Correlation IDs and trace context propagated in all messages for distributed tracing.
- Provide a simple dashboard or CLI for real-time monitoring and debugging.

Central technology suggestions

- OpenTelemetry for tracing and metrics.
- Prometheus for metrics scraping and alerting.
- Winston or Pino for structured logging in Node environments.
