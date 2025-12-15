/**
 * Serializer interface for encoding/decoding messages.
 * Implementations handle different formats (JSON, CBOR, Protobuf, etc.).
 */
export interface Serializer {
  /** Encodes data to a transmittable format. */
  encode<T>(data: T): Uint8Array | string;

  /** Decodes received data back to its original form. */
  decode<T>(data: Uint8Array | string): T;

  /** MIME content type for this serializer. */
  readonly contentType: string;
}
