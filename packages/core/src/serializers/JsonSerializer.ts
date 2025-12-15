import type { Serializer } from "../types/serializer";

/**
 * JSON serializer implementation.
 */
export class JsonSerializer implements Serializer {
  readonly contentType = "application/json";

  encode<T>(data: T): string {
    return JSON.stringify(data);
  }

  decode<T>(data: Uint8Array | string): T {
    const str = typeof data === "string" ? data : new TextDecoder().decode(data);
    return JSON.parse(str) as T;
  }
}
