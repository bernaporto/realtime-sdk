// Types

// Channel
export { Channel, ChannelRegistry } from "./channel";

// Connection
export {
  type AuthProvider,
  Connection,
  type ConnectionConfig,
} from "./connection";
// Messages
export {
  isCommand,
  isError,
  isEvent,
  isMessageEnvelope,
  isQuery,
  isReply,
  isSnapshot,
  type JsonSchema,
  MessageFactory,
  type MessageFactoryConfig,
  SchemaRegistry,
  SchemaValidationError,
  type SchemaValidator,
  SimpleSchemaValidator,
  type ValidationError,
  type ValidationResult,
} from "./messages";
// Middleware
export {
  type Middleware,
  MiddlewareChain,
  type MiddlewareContext,
  type NextFunction,
} from "./middleware";

// Serializers
export { JsonSerializer } from "./serializers";

// Transports
export {
  isWebSocketSupported,
  isWebTransportSupported,
  MockTransport,
  type TransportCandidate,
  TransportNegotiationError,
  TransportNegotiator,
  type TransportNegotiatorConfig,
  WebSocketTransport,
  type WebSocketTransportConfig,
} from "./transports";

// Types
export * from "./types";

// Utilities
export { Backoff, EventEmitter, generateId, sleep, timestamp } from "./utils";
