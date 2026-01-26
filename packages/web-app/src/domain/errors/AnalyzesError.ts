/**
 * AnalyzesError types
 * Explicit domain error handling for analyzes operations
 */

export class AnalyzesNetworkError extends Error {
  readonly kind = "AnalyzesNetworkError" as const;

  constructor(
    message: string = "Analyzes network error occurred",
    readonly originalError?: Error
  ) {
    super(message);
    this.name = "AnalyzesNetworkError";
  }
}

export class AnalyzesTimeout extends Error {
  readonly kind = "AnalyzesTimeout" as const;

  constructor(message: string = "Analyzes service request timed out") {
    super(message);
    this.name = "AnalyzesTimeout";
  }
}

export class AnalyzesServerError extends Error {
  readonly kind = "AnalyzesServerError" as const;

  constructor(
    message: string = "Analyzes server returned an error",
    readonly statusCode: number = 500
  ) {
    super(message);
    this.name = "AnalyzesServerError";
  }
}

export type AnalyzesError = AnalyzesNetworkError | AnalyzesTimeout | AnalyzesServerError;

/**
 * Type guard to check if error is an AnalyzesError
 */
export function isAnalyzesError(error: unknown): error is AnalyzesError {
  return (
    error instanceof AnalyzesNetworkError ||
    error instanceof AnalyzesTimeout ||
    error instanceof AnalyzesServerError
  );
}
