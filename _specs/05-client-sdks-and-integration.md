Purpose

How to structure client SDKs and integration points.

Sketch

- Provide a small core SDK (TS) and build thin adapters for frameworks: React, Vue, Svelte, Angular, and plain DOM.
- Expose idiomatic primitives per framework: hooks for React, stores for Svelte, composables for Vue.
- Offer server-side Node SDK for SSR and microservices.
- Keep the runtime small and use tree-shaking friendly exports so apps include only what's needed.

Integration patterns

- UI pattern: ephemeral subscriptions for components, global connection manager for app lifecycle.
- Server pattern: stateless workers that connect to a message broker, persistent presence stored in Redis.

Central technology suggestions

- TypeScript, Rollup/Vite for bundling, and TS typings for all public APIs.
- Optional helper libs: React Query-like cache layer for optimistic updates and deduping.
