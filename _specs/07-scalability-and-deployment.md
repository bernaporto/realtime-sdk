Purpose

Scalability and deployment strategies for the framework.

Sketch

- Stateless core: design the core to be horizontally scalable, with no single point of failure.
- Brokered messaging: recommend using a message broker (e.g., Redis, NATS, Kafka) for fan-out, presence, and state sync across nodes.
- Sharding: support sharding of channels/topics for large-scale deployments.
- Edge support: allow for edge-deployed gateways (Cloudflare Workers, AWS Lambda@Edge) to reduce latency and offload auth/rate limiting.
- Deployment: provide Docker images and Helm charts for easy deployment in Kubernetes environments.

Central technology suggestions

- Redis Streams, NATS, or Kafka for backend message brokering.
- Docker, Kubernetes, and Helm for deployment automation.
- Cloudflare Workers or similar for edge gateway support.
