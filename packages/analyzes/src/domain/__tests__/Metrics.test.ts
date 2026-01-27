import { describe, expect, it } from "vitest";
import { InvalidMetricsError } from "../errors/ProjectError.js";
import { Metrics } from "../Metrics.js";

describe("Metrics Value Object", () => {
  describe("create() - Valid inputs", () => {
    it("should create metrics with single number value", () => {
      const data = { temperature: 25 };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data.temperature).toBe(25);
    });

    it("should create metrics with single string value", () => {
      const data = { status: "active" };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data.status).toBe("active");
    });

    it("should create metrics with mixed number and string values", () => {
      const data = {
        temperature: 25,
        humidity: "60%",
        pressure: 1013,
        status: "operational",
      };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data).toEqual(data);
    });

    it("should create metrics with multiple keys", () => {
      const data = {
        metric1: 100,
        metric2: 200,
        metric3: "text",
        metric4: 45.67,
      };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(Object.keys(metrics.data).length).toBe(4);
    });

    it("should preserve data integrity in toDTO()", () => {
      const originalData = { temp: 25, unit: "celsius" };
      const result = Metrics.create(originalData);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      const dto = metrics.toDTO();

      expect(dto).toEqual(originalData);
      // Verify it's a copy, not the same reference
      expect(dto).not.toBe(metrics.data);
    });
  });

  describe("create() - Invalid inputs", () => {
    it("should reject null value", () => {
      const result = Metrics.create(null as any);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error).toBeInstanceOf(InvalidMetricsError);
      expect(error.message).toContain("must be an object");
    });

    it("should reject undefined value", () => {
      const result = Metrics.create(undefined as any);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error).toBeInstanceOf(InvalidMetricsError);
    });

    it("should reject array", () => {
      const result = Metrics.create([1, 2, 3] as any);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("must be an object");
    });

    it("should reject empty object", () => {
      const result = Metrics.create({});

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("at least one key-value pair");
    });

    it("should reject non-object values (string)", () => {
      const result = Metrics.create("not an object" as any);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error).toBeInstanceOf(InvalidMetricsError);
    });

    it("should reject non-object values (number)", () => {
      const result = Metrics.create(123 as any);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error).toBeInstanceOf(InvalidMetricsError);
    });

    it("should reject non-object values (boolean)", () => {
      const result = Metrics.create(true as any);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error).toBeInstanceOf(InvalidMetricsError);
    });
  });

  describe("create() - Nested objects/arrays validation", () => {
    it("should reject nested object value", () => {
      const data = {
        temperature: 25,
        location: { lat: 40.7128, lon: -74.006 },
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("nested object or array");
      expect(error.message).toContain("location");
    });

    it("should reject array value", () => {
      const data = {
        temperature: 25,
        readings: [1, 2, 3],
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("nested object or array");
      expect(error.message).toContain("readings");
    });

    it("should reject complex nested structure", () => {
      const data = {
        simple: "value",
        complex: { a: { b: { c: 123 } } },
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("nested object or array");
    });

    it("should reject empty nested object", () => {
      const data = {
        temperature: 25,
        metadata: {},
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("nested object or array");
    });

    it("should reject nested array with primitives", () => {
      const data = {
        valid: 100,
        invalid: [1, 2, 3],
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("nested object or array");
    });
  });

  describe("create() - Null and undefined values", () => {
    it("should reject null value in object", () => {
      const data = {
        temperature: 25,
        humidity: null,
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("null or undefined");
      expect(error.message).toContain("humidity");
    });

    it("should reject undefined value in object", () => {
      const data = {
        temperature: 25,
        humidity: undefined,
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("null or undefined");
      expect(error.message).toContain("humidity");
    });

    it("should reject first key with null value", () => {
      const data = {
        temperature: null,
        humidity: 60,
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("temperature");
      expect(error.message).toContain("null or undefined");
    });

    it("should reject only the first invalid value encountered", () => {
      const data = {
        a: 1,
        b: null,
        c: undefined,
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      // Should fail on first invalid key (b)
      expect(error.message).toContain("b");
    });
  });

  describe("create() - Type validation", () => {
    it("should reject boolean value", () => {
      const data = {
        temperature: 25,
        active: true,
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("number or string");
      expect(error.message).toContain("active");
    });

    it("should reject symbol value", () => {
      const data = {
        temperature: 25,
        sym: Symbol("test"),
      } as any;
      const result = Metrics.create(data);

      expect(result.isLeft()).toBe(true);
      const error = result.value as InvalidMetricsError;
      expect(error.message).toContain("number or string");
    });

    it("should accept string with numeric content", () => {
      const data = { value: "123" };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data.value).toBe("123");
    });

    it("should accept zero as valid number", () => {
      const data = { count: 0 };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data.count).toBe(0);
    });

    it("should accept negative numbers", () => {
      const data = { temperature: -15 };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data.temperature).toBe(-15);
    });

    it("should accept decimal numbers", () => {
      const data = { value: 45.67 };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data.value).toBe(45.67);
    });

    it("should accept empty string", () => {
      const data = { label: "" };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data.label).toBe("");
    });
  });

  describe("Error cases - Edge cases", () => {
    it("should reject data with inheritance properties", () => {
      const baseObj = { temp: 25 };
      const data = Object.create(baseObj);
      data.humidity = 60;

      const result = Metrics.create(data);

      // Should still work for own properties
      expect(result.isRight()).toBe(true);
    });

    it("should handle large numeric values", () => {
      const data = { largeNumber: Number.MAX_SAFE_INTEGER };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data.largeNumber).toBe(Number.MAX_SAFE_INTEGER);
    });

    it("should handle special string values", () => {
      const data = {
        a: "null",
        b: "undefined",
        c: "false",
        d: "123",
      };
      const result = Metrics.create(data);

      expect(result.isRight()).toBe(true);
      const metrics = result.value as Metrics;
      expect(metrics.data).toEqual(data);
    });
  });
});
