/**
 * MetricsError union type
 * Explicit domain error handling for metrics operations
 */

export class NetworkError extends Error {
  readonly kind = "NetworkError" as const;

  constructor(
    message: string = "Network error occurred",
    readonly originalError?: Error
  ) {
    super(message);
    this.name = "NetworkError";
  }
}

export class SimulatorTimeout extends Error {
  readonly kind = "SimulatorTimeout" as const;

  constructor(message: string = "Metrics simulator request timed out") {
    super(message);
    this.name = "SimulatorTimeout";
  }
}

export class InvalidPlaceId extends Error {
  readonly kind = "InvalidPlaceId" as const;

  constructor(message: string = "Invalid place ID format") {
    super(message);
    this.name = "InvalidPlaceId";
  }
}

export type MetricsError = NetworkError | SimulatorTimeout | InvalidPlaceId;

/**
 * Type guard to check if error is a MetricsError
 */
export function isMetricsError(error: unknown): error is MetricsError {
  return (
    error instanceof NetworkError ||
    error instanceof SimulatorTimeout ||
    error instanceof InvalidPlaceId
  );
}
