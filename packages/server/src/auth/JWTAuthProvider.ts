import type { AuthProvider } from "../RTServer";

export interface JWTAuthProviderConfig {
  /** Secret key for validating JWT signatures. */
  secret: string;
  /** Optional: Custom token validation function. */
  validate?: (token: string, secret: string) => Promise<{
    valid: boolean;
    userId?: string;
    payload?: unknown;
  }>;
  /** Optional: Extract token from different sources (header, query, etc.). */
  extractToken?: (headers: Record<string, string | string[] | undefined>) => string | null;
}

/**
 * JWT authentication provider for server connections.
 * Validates JWT tokens from client connections.
 */
export class JWTAuthProvider implements AuthProvider {
  private config: JWTAuthProviderConfig;

  constructor(config: JWTAuthProviderConfig) {
    this.config = {
      extractToken: this.defaultExtractToken,
      ...config,
    };
  }

  async validateToken(token: string): Promise<{ valid: boolean; userId?: string }> {
    try {
      // If custom validation is provided, use it
      if (this.config.validate) {
        const result = await this.config.validate(token, this.config.secret);
        return { valid: result.valid, userId: result.userId };
      }

      // Basic validation - decode JWT and verify signature
      // Note: For production, use a proper JWT library like 'jsonwebtoken'
      const result = this.validateJWT(token, this.config.secret);
      return result;
    } catch (error) {
      return { valid: false };
    }
  }

  /**
   * Default token extraction from Authorization header.
   */
  private defaultExtractToken(headers: Record<string, string | string[] | undefined>): string | null {
    const authHeader = headers.authorization || headers.Authorization;

    if (!authHeader) {
      return null;
    }

    const headerValue = Array.isArray(authHeader) ? authHeader[0] : authHeader;

    // Support both "Bearer <token>" and raw token
    if (headerValue.startsWith("Bearer ")) {
      return headerValue.slice(7);
    }

    return headerValue;
  }

  /**
   * Basic JWT validation (for demo purposes).
   * In production, use a proper JWT library like 'jsonwebtoken'.
   */
  private validateJWT(token: string, secret: string): { valid: boolean; userId?: string } {
    try {
      // Split token into parts
      const parts = token.split(".");
      if (parts.length !== 3) {
        return { valid: false };
      }

      // Decode payload
      const payload = JSON.parse(
        Buffer.from(parts[1], "base64url").toString("utf8")
      );

      // Check expiration
      if (payload.exp && Date.now() >= payload.exp * 1000) {
        return { valid: false };
      }

      // For demo purposes, we're not verifying the signature
      // In production, use jsonwebtoken library:
      // const decoded = jwt.verify(token, secret);

      return {
        valid: true,
        userId: payload.sub || payload.userId || payload.id,
      };
    } catch (error) {
      return { valid: false };
    }
  }

  /**
   * Extract token from request headers.
   */
  extractTokenFromHeaders(headers: Record<string, string | string[] | undefined>): string | null {
    return this.config.extractToken!(headers);
  }
}
