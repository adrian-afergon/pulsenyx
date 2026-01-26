import {
  AnalyzesNetworkError,
  AnalyzesServerError,
  AnalyzesTimeout,
} from "@/domain/errors/AnalyzesError";
import type { Place } from "@/domain/Place";
import type { AnalyzesService } from "@/domain/ports/AnalyzesService";
import type { Either } from "@/infrastructure/Either";
import { Either as EitherModule } from "@/infrastructure/Either";

/**
 * HttpAnalyzesService
 * Infrastructure adapter calling analyzes service via HTTP
 * Implements AnalyzesService port
 */
export class HttpAnalyzesService implements AnalyzesService {
  private readonly analyzesBaseUrl: string;
  private readonly timeoutMs: number;

  constructor(
    analyzesBaseUrl: string = process.env.ANALYZES_SERVICE_URL || "http://localhost:3001",
    timeoutMs: number = 15000
  ) {
    this.analyzesBaseUrl = analyzesBaseUrl;
    this.timeoutMs = timeoutMs;
  }

  async createProject(place: Place, metricsData: string): Promise<Either<Error, void>> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const requestBody = {
          placeId: place.id,
          placeName: place.name,
          placeDescription: place.description,
          latitude: place.coordinates.latitude,
          longitude: place.coordinates.longitude,
          metricsData,
        };

        const response = await fetch(`${this.analyzesBaseUrl}/project`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text();
          return EitherModule.left(
            new AnalyzesServerError(
              `Analyzes service returned status ${response.status}: ${errorText}`,
              response.status
            )
          );
        }

        return EitherModule.right(void 0);
      } catch (error) {
        clearTimeout(timeoutId);

        // Check if it's an abort error (timeout)
        if (error instanceof Error && error.name === "AbortError") {
          return EitherModule.left(
            new AnalyzesTimeout(`Analyzes service request timed out after ${this.timeoutMs}ms`)
          );
        }

        // Network error
        if (error instanceof TypeError) {
          return EitherModule.left(
            new AnalyzesNetworkError(`Network error: ${error.message}`, error)
          );
        }

        throw error;
      }
    } catch (error) {
      console.error("HttpAnalyzesService error:", error);
      return EitherModule.left(
        error instanceof Error ? error : new AnalyzesNetworkError("Unknown error occurred")
      );
    }
  }
}
