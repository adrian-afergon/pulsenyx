import { describe, expect, it } from "vitest";
import { Either } from "@/infrastructure/Either";

describe("Either Monad", () => {
  describe("Left", () => {
    it("should create a left value", () => {
      const error = new Error("Test error");
      const left = Either.left(error);

      expect(left.isLeft()).toBe(true);
      expect(left.isRight()).toBe(false);
      expect(left.value).toBe(error);
    });

    it("should fold with onLeft function", () => {
      const left = Either.left<Error, string>(new Error("Test error"));
      const result = left.fold(
        (e: Error) => `Error: ${e.message}`,
        (v: string) => `Value: ${v}`
      );

      expect(result).toBe("Error: Test error");
    });

    it("should map left without applying function", () => {
      const left = Either.left(new Error("Test error"));
      const mapped = left.map((v: string) => v.toUpperCase());

      expect(mapped.isLeft()).toBe(true);
      expect((mapped.value as Error).message).toBe("Test error");
    });

    it("should mapLeft and transform error", () => {
      const left = Either.left<Error, string>(new Error("Test error"));
      const mapped = left.mapLeft((e: Error) => new Error(`Wrapped: ${e.message}`));

      expect(mapped.isLeft()).toBe(true);
      expect((mapped.value as Error).message).toBe("Wrapped: Test error");
    });

    it("should return fallback with getOrElse", () => {
      const left = Either.left<Error, string>(new Error("Test error"));
      const result = left.getOrElse("fallback");

      expect(result).toBe("fallback");
    });
  });

  describe("Right", () => {
    it("should create a right value", () => {
      const right = Either.right(42);

      expect(right.isLeft()).toBe(false);
      expect(right.isRight()).toBe(true);
      expect(right.value).toBe(42);
    });

    it("should fold with onRight function", () => {
      const right = Either.right<number, Error>(42);
      const result = right.fold(
        (e: Error) => `Error: ${e.message}`,
        (v: number) => `Value: ${v}`
      );

      expect(result).toBe("Value: 42");
    });

    it("should map and apply function", () => {
      const right = Either.right<number, Error>(10);
      const mapped = right.map((v: number) => v * 2);

      expect(mapped.isRight()).toBe(true);
      expect(mapped.value).toBe(20);
    });

    it("should mapLeft without transforming", () => {
      const right = Either.right(42);
      const mapped = right.mapLeft((e: Error) => new Error(`Wrapped: ${e.message}`));

      expect(mapped.isRight()).toBe(true);
      expect(mapped.value).toBe(42);
    });

    it("should flatMap with another Either", () => {
      const right = Either.right<number, Error>(10);
      const result = right.flatMap((v: number) => Either.right<number, Error>(v * 2));

      expect(result.isRight()).toBe(true);
      expect(result.value).toBe(20);
    });

    it("should flatMap returning Left", () => {
      const right = Either.right<number, Error>(10);
      const result = right.flatMap(() =>
        Either.left<Error, number>(new Error("Computation failed"))
      );

      expect(result.isLeft()).toBe(true);
      expect((result.value as Error).message).toBe("Computation failed");
    });

    it("should return value with getOrElse", () => {
      const right = Either.right(42);
      const result = right.getOrElse(0);

      expect(result).toBe(42);
    });
  });
});
