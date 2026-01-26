/**
 * Metrics value object
 * Represents project metrics data
 */
export interface MetricsData {
  [key: string]: number | string;
}

export class Metrics {
  readonly data: MetricsData;

  constructor(data: MetricsData) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Metrics data must be a non-empty object");
    }
    this.data = data;
  }

  static create(data: MetricsData): Metrics {
    return new Metrics(data);
  }

  toDTO(): MetricsData {
    return { ...this.data };
  }
}
