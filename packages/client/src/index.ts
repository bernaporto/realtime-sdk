// Client

export type {
  ConnectionState,
  Serializer,
  Transport,
} from "@realtime-sdk/core";
// Re-export commonly used types from core
export {
  JsonSerializer,
  WebSocketDriver,
  type WebSocketDriverConfig,
} from "@realtime-sdk/core";
// Auth
export {
  JWTAuthProvider,
  type JWTAuthProviderConfig,
} from "./auth";
export {
  type AuthProvider,
  ClientChannel,
  type RTClientAuthConfig,
  type RTClientConfig,
  type RTClientStateConfig,
  type RTClientTransportConfig,
} from "./client";

// React
export {
  ChannelProvider,
  type ChannelProviderProps,
  RTClientProvider,
  type RTClientProviderProps,
  useChannel,
  useChannelContext,
  useChannelState,
  useChannelWithState,
  useConnection,
  useRTClient,
  useSelected,
} from "./react";
// State
export {
  ConflictResolution,
  type ConflictResolver,
  getByPath,
  InMemoryStateAdapter,
  type StateAdapter,
  type StateListener,
  StateManager,
  type StateManagerConfig,
  setByPath,
} from "./state";

import { RTClient } from './client';
export default RTClient;