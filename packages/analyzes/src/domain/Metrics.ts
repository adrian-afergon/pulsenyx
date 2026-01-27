/**
 * Metrics value object
 * Represents project metrics data as Record<string, number | string>
 */
import type { Either } from "../infrastructure/shared/Either.js";
import { Either as EitherModule } from "../infrastructure/shared/Either.js";
import { InvalidMetricsError } from "./errors/ProjectError.js";

export interface MetricsData {
  [key: string]: number | string;
}

export class Metrics {
  readonly data: MetricsData;

  private constructor(data: MetricsData) {
    this.data = data;
  }

  /**
   * Create a Metrics instance from raw data
   * Validates that data is a flat Record<string, number | string>
   * @param data - The metrics data to validate
   * @returns Either<InvalidMetricsError, Metrics>
   */
  static create(data: MetricsData): Either<InvalidMetricsError, Metrics> {
    // Check if data is an object and not an array
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return EitherModule.left(new InvalidMetricsError("Metrics data must be an object"));
    }

    // Check if metrics has at least one key
    if (Metrics.isEmpty(data)) {
      return EitherModule.left(
        new InvalidMetricsError("Metrics data must contain at least one key-value pair")
      );
    }

    // Check for nested objects/arrays and null/undefined values
    const validationError = Metrics.validateValues(data);
    if (validationError) {
      return EitherModule.left(validationError);
    }

    return EitherModule.right(new Metrics(data));
  }

  /**
   * Validate that all values are number or string (not nested objects/arrays/null/undefined)
   * @private
   */
  private static validateValues(data: MetricsData): InvalidMetricsError | null {
    for (const [key, value] of Object.entries(data)) {
      if (value === null || value === undefined) {
        return new InvalidMetricsError(`Metrics key "${key}" cannot have null or undefined value`);
      }

      if (typeof value === "object") {
        return new InvalidMetricsError(
          `Metrics key "${key}" contains nested object or array - only flat Record<string, number | string> allowed`
        );
      }

      if (typeof value !== "number" && typeof value !== "string") {
        return new InvalidMetricsError(
          `Metrics key "${key}" must be a number or string, got ${typeof value}`
        );
      }
    }

    return null;
  }

  /**
   * Check if metrics object is empty
   * @private
   */
  private static isEmpty(data: MetricsData): boolean {
    return Object.keys(data).length === 0;
  }

  toDTO(): MetricsData {
    return { ...this.data };
  }
}
