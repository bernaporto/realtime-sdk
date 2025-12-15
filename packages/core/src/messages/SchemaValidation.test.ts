import { describe, expect, it } from "vitest";
import { MessageFactory } from "./MessageFactory";
import {
  SchemaRegistry,
  SchemaValidationError,
  SimpleSchemaValidator,
} from "./SchemaValidation";

describe("SimpleSchemaValidator", () => {
  const validator = new SimpleSchemaValidator();

  it("validates primitive types", () => {
    expect(validator.validate("hello", { type: "string" }).valid).toBe(true);
    expect(validator.validate(42, { type: "number" }).valid).toBe(true);
    expect(validator.validate(true, { type: "boolean" }).valid).toBe(true);
    expect(validator.validate(null, { type: "null" }).valid).toBe(true);

    expect(validator.validate("hello", { type: "number" }).valid).toBe(false);
  });

  it("validates string constraints", () => {
    expect(
      validator.validate("abc", { type: "string", minLength: 2 }).valid,
    ).toBe(true);
    expect(
      validator.validate("a", { type: "string", minLength: 2 }).valid,
    ).toBe(false);

    expect(
      validator.validate("ab", { type: "string", maxLength: 3 }).valid,
    ).toBe(true);
    expect(
      validator.validate("abcd", { type: "string", maxLength: 3 }).valid,
    ).toBe(false);

    expect(
      validator.validate("abc123", { type: "string", pattern: "^[a-z0-9]+$" })
        .valid,
    ).toBe(true);
    expect(
      validator.validate("ABC", { type: "string", pattern: "^[a-z]+$" }).valid,
    ).toBe(false);
  });

  it("validates number constraints", () => {
    expect(validator.validate(5, { type: "number", minimum: 0 }).valid).toBe(
      true,
    );
    expect(validator.validate(-1, { type: "number", minimum: 0 }).valid).toBe(
      false,
    );

    expect(validator.validate(5, { type: "number", maximum: 10 }).valid).toBe(
      true,
    );
    expect(validator.validate(15, { type: "number", maximum: 10 }).valid).toBe(
      false,
    );
  });

  it("validates enum values", () => {
    const schema = { enum: ["a", "b", "c"] };

    expect(validator.validate("a", schema).valid).toBe(true);
    expect(validator.validate("d", schema).valid).toBe(false);
  });

  it("validates object properties", () => {
    const schema = {
      type: "object" as const,
      properties: {
        name: { type: "string" as const },
        age: { type: "number" as const },
      },
      required: ["name"],
    };

    expect(validator.validate({ name: "John", age: 30 }, schema).valid).toBe(
      true,
    );
    expect(validator.validate({ name: "John" }, schema).valid).toBe(true);
    expect(validator.validate({ age: 30 }, schema).valid).toBe(false);
    expect(validator.validate({ name: 123 }, schema).valid).toBe(false);
  });

  it("validates arrays", () => {
    const schema = {
      type: "array" as const,
      items: { type: "number" as const },
    };

    expect(validator.validate([1, 2, 3], schema).valid).toBe(true);
    expect(validator.validate([1, "two", 3], schema).valid).toBe(false);
  });
});

describe("SchemaRegistry", () => {
  it("registers and retrieves schemas", () => {
    const registry = new SchemaRegistry();
    const schema = { type: "object" as const };

    registry.register("chat.message", schema);
    expect(registry.get("chat.message")).toBe(schema);
    expect(registry.get("unknown")).toBeUndefined();
  });

  it("validates messages against registered schemas", () => {
    const registry = new SchemaRegistry();
    const factory = new MessageFactory({ source: "test" });

    registry.register("chat.message", {
      type: "object",
      properties: { text: { type: "string" } },
      required: ["text"],
    });

    const validMsg = factory.event("chat.message", { text: "hello" });
    const invalidMsg = factory.event("chat.message", { text: 123 });
    const noSchemaMsg = factory.event("other.topic", { anything: true });

    expect(registry.validateMessage(validMsg).valid).toBe(true);
    expect(registry.validateMessage(invalidMsg).valid).toBe(false);
    expect(registry.validateMessage(noSchemaMsg).valid).toBe(true);
  });

  it("creates validation middleware", async () => {
    const registry = new SchemaRegistry();
    const factory = new MessageFactory({ source: "test" });

    registry.register("test", {
      type: "object",
      required: ["value"],
    });

    const middleware = registry.createMiddleware();
    let nextCalled = false;
    const next = async () => {
      nextCalled = true;
    };

    // Valid message passes
    const validMsg = factory.event("test", { value: 1 });
    await middleware(validMsg, {}, next);
    expect(nextCalled).toBe(true);

    // Invalid message throws
    nextCalled = false;
    const invalidMsg = factory.event("test", {});

    await expect(middleware(invalidMsg, {}, next)).rejects.toThrow(
      SchemaValidationError,
    );
    expect(nextCalled).toBe(false);
  });
});
