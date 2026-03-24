import { NetworkError, SimulatorTimeout } from "../../domain/errors/MetricsError";
import type { MetricsRepository } from "../../domain/ports/MetricsRepository";
import type { Either } from "../Either";
import { Either as EitherModule } from "../Either";

/**
 * HttpMetricsAdapter
 * Infrastructure adapter calling metrics-simulator service via HTTP
 * Implements MetricsRepository port
 */
export class HttpMetricsAdapter implements MetricsRepository {
  private readonly simulatorBaseUrl: string;
  private readonly timeoutMs: number;

  constructor(
    simulatorBaseUrl: string = process.env.METRICS_URL || "http://localhost:4000",
    timeoutMs: number = 15000
  ) {
    this.simulatorBaseUrl = simulatorBaseUrl;
    this.timeoutMs = timeoutMs;
  }

  async getMetricsForPlace(placeId: string, latitude: number, longitude: number): Promise<Either<Error, string>> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const response = await fetch(`${this.simulatorBaseUrl}/metrics`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ placeId, latitude, longitude }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text();
          return EitherModule.left(
            new NetworkError(`Simulator returned status ${response.status}: ${errorText}`)
          );
        }

        const csvData = await response.text();
        return EitherModule.right(csvData);
      } catch (error) {
        clearTimeout(timeoutId);

        // Check if it's an abort error (timeout)
        if (error instanceof Error && error.name === "AbortError") {
          return EitherModule.left(
            new SimulatorTimeout(`Metrics simulator request timed out after ${this.timeoutMs}ms`)
          );
        }

        // Network error
        if (error instanceof TypeError) {
          return EitherModule.left(new NetworkError(`Network error: ${error.message}`, error));
        }

        throw error;
      }
    } catch (error) {
      console.error(error);
      return EitherModule.left(
        error instanceof Error ? error : new NetworkError("Unknown error occurred")
      );
    }
  }
}
