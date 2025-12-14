# Initial State & Hydration

## Task: Implement Initial State Delivery and Hydration

**Description:**
Ensure the backend sends initial state after connection or subscription, and the client hydrates local state accordingly.

**Subtasks:**
- Add logic for backend to send initial state (snapshot/init message) after handshake or subscription.
- Support batching of initial state messages for multiple channels/paths.
- Expose loading state or promise in client until initial state is received.
- Handle optimistic updates and reconciliation after hydration.

**Success Criteria:**
- Client always receives and hydrates initial state before rendering.
- Batching works for multi-channel/section subscriptions.
- Optimistic updates are reconciled after hydration.
- All code is type-safe and documented.
