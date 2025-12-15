import type { MessageEnvelope } from "../types/message";

/**
 * JSON Schema definition (subset of JSON Schema Draft 7).
 */
export interface JsonSchema {
  type?: string | string[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  enum?: unknown[];
  const?: unknown;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  additionalProperties?: boolean | JsonSchema;
  oneOf?: JsonSchema[];
  anyOf?: JsonSchema[];
  allOf?: JsonSchema[];
  $ref?: string;
}

/**
 * Validation error details.
 */
export interface ValidationError {
  path: string;
  message: string;
  value?: unknown;
}

/**
 * Result of schema validation.
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * Schema validator interface.
 * Implementations can use JSON Schema, Zod, or other validation libraries.
 */
export interface SchemaValidator {
  validate(data: unknown, schema: JsonSchema): ValidationResult;
}

/**
 * Simple JSON Schema validator for basic type checking.
 * For production use, consider using a full JSON Schema library like Ajv.
 */
export class SimpleSchemaValidator implements SchemaValidator {
  validate(data: unknown, schema: JsonSchema, path = ""): ValidationResult {
    const errors: ValidationError[] = [];

    if (schema.type) {
      const types = Array.isArray(schema.type) ? schema.type : [schema.type];
      const actualType = this.getType(data);

      if (!types.includes(actualType)) {
        errors.push({
          path: path || "root",
          message: `Expected ${types.join(" | ")}, got ${actualType}`,
          value: data,
        });
        return { valid: false, errors };
      }
    }

    if (schema.enum && !schema.enum.includes(data)) {
      errors.push({
        path: path || "root",
        message: `Value must be one of: ${schema.enum.join(", ")}`,
        value: data,
      });
    }

    if (schema.const !== undefined && data !== schema.const) {
      errors.push({
        path: path || "root",
        message: `Value must be ${JSON.stringify(schema.const)}`,
        value: data,
      });
    }

    if (typeof data === "string") {
      if (schema.minLength !== undefined && data.length < schema.minLength) {
        errors.push({ path, message: `String must be at least ${schema.minLength} characters` });
      }
      if (schema.maxLength !== undefined && data.length > schema.maxLength) {
        errors.push({ path, message: `String must be at most ${schema.maxLength} characters` });
      }
      if (schema.pattern && !new RegExp(schema.pattern).test(data)) {
        errors.push({ path, message: `String must match pattern: ${schema.pattern}` });
      }
    }

    if (typeof data === "number") {
      if (schema.minimum !== undefined && data < schema.minimum) {
        errors.push({ path, message: `Number must be >= ${schema.minimum}` });
      }
      if (schema.maximum !== undefined && data > schema.maximum) {
        errors.push({ path, message: `Number must be <= ${schema.maximum}` });
      }
    }

    if (typeof data === "object" && data !== null && !Array.isArray(data)) {
      const obj = data as Record<string, unknown>;

      if (schema.required) {
        for (const key of schema.required) {
          if (!(key in obj)) {
            errors.push({ path: `${path}.${key}`, message: `Missing required property: ${key}` });
          }
        }
      }

      if (schema.properties) {
        for (const [key, propSchema] of Object.entries(schema.properties)) {
          if (key in obj) {
            const result = this.validate(obj[key], propSchema, path ? `${path}.${key}` : key);
            errors.push(...result.errors);
          }
        }
      }
    }

    if (Array.isArray(data) && schema.items) {
      for (let i = 0; i < data.length; i++) {
        const result = this.validate(data[i], schema.items, `${path}[${i}]`);
        errors.push(...result.errors);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  private getType(value: unknown): string {
    if (value === null) return "null";
    if (Array.isArray(value)) return "array";
    return typeof value;
  }
}

/**
 * Schema registry for storing and retrieving schemas by topic pattern.
 */
export class SchemaRegistry {
  private schemas = new Map<string, JsonSchema>();
  private validator: SchemaValidator;

  constructor(validator?: SchemaValidator) {
    this.validator = validator ?? new SimpleSchemaValidator();
  }

  /** Registers a schema for a topic pattern. */
  register(topic: string, schema: JsonSchema): void {
    this.schemas.set(topic, schema);
  }

  /** Retrieves a schema for a topic. */
  get(topic: string): JsonSchema | undefined {
    return this.schemas.get(topic);
  }

  /** Validates a message payload against its registered schema. */
  validateMessage(message: MessageEnvelope): ValidationResult {
    const schema = this.schemas.get(message.topic);

    if (!schema) {
      return { valid: true, errors: [] };
    }

    return this.validator.validate(message.payload, schema);
  }

  /** Creates validation middleware that rejects invalid messages. */
  createMiddleware() {
    return async (
      message: MessageEnvelope,
      _context: unknown,
      next: () => Promise<void>,
    ) => {
      const result = this.validateMessage(message);

      if (!result.valid) {
        throw new SchemaValidationError(
          `Schema validation failed for topic "${message.topic}"`,
          result.errors,
        );
      }

      await next();
    };
  }
}

/**
 * Error thrown when schema validation fails.
 */
export class SchemaValidationError extends Error {
  readonly errors: ValidationError[];

  constructor(message: string, errors: ValidationError[]) {
    super(message);
    this.name = "SchemaValidationError";
    this.errors = errors;
  }
}
