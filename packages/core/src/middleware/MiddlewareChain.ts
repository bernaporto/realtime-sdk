import type { MessageEnvelope } from "../types/message";

export interface MiddlewareContext {
  direction: "inbound" | "outbound";
  connection: { id: string };
}

export type NextFunction = () => Promise<void> | void;

export type Middleware = (
  message: MessageEnvelope,
  context: MiddlewareContext,
  next: NextFunction,
) => Promise<void> | void;

/**
 * Chainable middleware pipeline for message processing.
 * Middleware can transform, validate, or intercept messages.
 */
export class MiddlewareChain {
  private middlewares: Middleware[] = [];

  /** Adds a middleware to the chain. */
  use(middleware: Middleware): this {
    this.middlewares.push(middleware);
    return this;
  }

  /** Executes the middleware chain for a message. */
  async execute(message: MessageEnvelope, context: MiddlewareContext): Promise<void> {
    let index = 0;

    const next: NextFunction = async () => {
      if (index < this.middlewares.length) {
        const middleware = this.middlewares[index++];
        await middleware(message, context, next);
      }
    };

    await next();
  }

  /** Returns the number of middlewares in the chain. */
  get length(): number {
    return this.middlewares.length;
  }

  /** Clears all middlewares from the chain. */
  clear(): void {
    this.middlewares = [];
  }
}
