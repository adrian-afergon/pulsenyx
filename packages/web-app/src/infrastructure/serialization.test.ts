import { describe, it, expect } from "vitest";
import { serializeError, serializeEither } from "@/infrastructure/serialization";
import { Either } from "@/infrastructure/Either";

describe("Serialization Utilities", () => {
  describe("serializeError", () => {
    it("should serialize Error objects to plain object", () => {
      const error = new Error("Test error");
      const serialized = serializeError(error);

      expect(serialized).toEqual({
        message: "Test error",
        name: "Error",
      });
      expect(serialized).not.toHaveProperty("stack");
    });

    it("should handle custom Error names", () => {
      class CustomError extends Error {
        constructor(message: string) {
          super(message);
          this.name = "CustomError";
        }
      }

      const error = new CustomError("Custom error");
      const serialized = serializeError(error);

      expect(serialized).toEqual({
        message: "Custom error",
        name: "CustomError",
      });
    });

    it("should convert non-Error values to serialized error", () => {
      const serialized = serializeError("string error");

      expect(serialized).toEqual({
        message: "string error",
        name: "UnknownError",
      });
    });

    it("should handle null/undefined gracefully", () => {
      const serialized = serializeError(null);

      expect(serialized).toEqual({
        message: "null",
        name: "UnknownError",
      });
    });
  });

  describe("serializeEither", () => {
    it("should serialize Right to success object", () => {
      const either = Either.right<string, Error>("success value");
      const serialized = serializeEither(either);

      expect(serialized).toEqual({
        success: true,
        data: "success value",
      });
      expect(serialized.error).toBeUndefined();
    });

    it("should serialize Left to error object", () => {
      const error = new Error("Test error");
      const either = Either.left<Error, string>(error);
      const serialized = serializeEither(either);

      expect(serialized).toEqual({
        success: false,
        error: {
          message: "Test error",
          name: "Error",
        },
      });
      expect(serialized.data).toBeUndefined();
    });

    it("should serialize complex Right values", () => {
      const data = { id: "123", name: "test", nested: { value: 42 } };
      const either = Either.right<typeof data, Error>(data);
      const serialized = serializeEither(either);

      expect(serialized).toEqual({
        success: true,
        data,
      });
    });

    it("should serialize arrays", () => {
      const data = [{ id: "1" }, { id: "2" }];
      const either = Either.right<typeof data, Error>(data);
      const serialized = serializeEither(either);

      expect(serialized).toEqual({
        success: true,
        data,
      });
    });
  });
});
