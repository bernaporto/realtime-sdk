# Scalability & Deployment

## Task: Enable Scalability and Production Deployment

**Description:**
Design for horizontal scalability and brokered messaging. Provide deployment automation (Docker, Kubernetes, Helm).

**Subtasks:**
- Refactor core/server to be stateless and horizontally scalable.
- Integrate a message broker (e.g., Redis, NATS, or Kafka) for state sync and fan-out.
- Add sharding support for channels/topics.
- Provide Dockerfile and Helm chart for deployment.

**Success Criteria:**
- Multiple server instances can run in parallel and sync state via broker.
- Channels/topics can be sharded for large-scale use.
- Project can be deployed using Docker and Helm.
- All code and configs are documented.
