import type { AuthProvider } from "@realtime-sdk/core";

export interface JWTAuthProviderConfig {
  /** JWT token or function to retrieve it. */
  token: string | (() => string | Promise<string>);
  /** Optional header name. Defaults to 'Authorization'. */
  headerName?: string;
  /** Optional token prefix. Defaults to 'Bearer '. */
  tokenPrefix?: string;
}

/**
 * JWT authentication provider for client connections.
 * Provides token-based authentication using JSON Web Tokens.
 */
export class JWTAuthProvider implements AuthProvider {
  private config: JWTAuthProviderConfig;

  constructor(config: JWTAuthProviderConfig) {
    this.config = {
      headerName: "Authorization",
      tokenPrefix: "Bearer ",
      ...config,
    };
  }

  async getToken(): Promise<string> {
    const { token, tokenPrefix } = this.config;

    // Resolve token (might be a function)
    const rawToken =
      typeof token === "function" ? await token() : token;

    // Add prefix if specified
    return tokenPrefix ? `${tokenPrefix}${rawToken}` : rawToken;
  }

  /**
   * Gets the header name for the token.
   */
  getHeaderName(): string {
    return this.config.headerName || "Authorization";
  }
}
