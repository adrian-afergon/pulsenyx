/**
 * Metrics value object
 * Represents project metrics data
 */
import type { Either } from "@/infrastructure/shared/Either";
import { Either as EitherModule } from "@/infrastructure/shared/Either";
import { InvalidMetricsError } from "./errors/ProjectError";

export interface MetricsData {
  [key: string]: number | string;
}

export class Metrics {
  readonly data: MetricsData;

  private constructor(data: MetricsData) {
    this.data = data;
  }

  static create(data: MetricsData): Either<InvalidMetricsError, Metrics> {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return EitherModule.left(new InvalidMetricsError());
    }
    return EitherModule.right(new Metrics(data));
  }

  toDTO(): MetricsData {
    return { ...this.data };
  }
}
