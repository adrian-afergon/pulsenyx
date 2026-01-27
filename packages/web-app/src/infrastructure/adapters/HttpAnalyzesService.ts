import {
  AnalyzesNetworkError,
  AnalyzesServerError,
  AnalyzesTimeout,
  AnalyzesValidationError,
} from "../../domain/errors/AnalyzesError";
import type { Place } from "../../domain/Place";
import type { AnalyzesService } from "../../domain/ports/AnalyzesService";
import type { AnalysisResult } from "../../domain/types";
import type { Either } from "../Either";
import { Either as EitherModule } from "../Either";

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

  /**
   * Parse CSV metrics string to Record object
   * @param csvData - CSV string with header row followed by data rows
   * @returns Record with key-value pairs from first two columns
   */
  private parseMetricsCsv(csvData: string): Record<string, number | string> {
    const rows = csvData
      .trim()
      .split("\n")
      .filter((row) => row.trim().length > 0);

    // Return empty object if only header or empty
    if (rows.length < 2) {
      return {};
    }

    const result: Record<string, number | string> = {};

    // Skip first row (header) and process remaining rows
    for (let i = 1; i < rows.length; i++) {
      const columns = rows[i].split(",");
      if (columns.length < 2) {
        continue;
      }

      const key = columns[0].trim();
      const valueStr = columns[1].trim();

      // Try to convert to number if it's numeric
      const value = /^-?\d+\.?\d*$/.test(valueStr) ? Number(valueStr) : valueStr;

      result[key] = value;
    }

    return result;
  }

  async createProject(place: Place, metricsData: string): Promise<Either<Error, void>> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const metricsObject = this.parseMetricsCsv(metricsData);

        // Validate that metrics is not empty
        if (Object.keys(metricsObject).length === 0) {
          clearTimeout(timeoutId);
          return EitherModule.left(
            new AnalyzesValidationError("Metrics validation failed: metrics object cannot be empty")
          );
        }

        const requestBody = {
          projectId: place.id,
          name: place.name,
          description: place.description,
          latitude: place.coordinates.latitude,
          longitude: place.coordinates.longitude,
          metrics: metricsObject,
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

  /**
   * Run analysis on a project
   * POST /projects/:id/analysis with 200s timeout
   * @param projectId - The project ID to analyze
   * @returns Either<AnalyzesError, AnalysisResult>
   */
  async runAnalysis(projectId: string): Promise<Either<any, AnalysisResult>> {
    const timeoutMs = 200000;
    try {
      const response = await this.fetchWithTimeout(
        `${this.analyzesBaseUrl}/project/${projectId}/analysis`,
        { method: "POST", headers: { "Content-Type": "application/json" } },
        timeoutMs
      );

      if (!response.ok) {
        return this.handleAnalysisError(response);
      }

      const data = await response.json();
      console.log("[HttpAnalyzesService] Raw response:", JSON.stringify(data, null, 2));
      return this.mapToAnalysisResult(data);
    } catch (error) {
      return this.handleAnalysisNetworkError(error);
    }
  }

  /**
   * Fetch with timeout support
   */
  private async fetchWithTimeout(
    url: string,
    init: RequestInit,
    timeoutMs: number
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Handle analysis error responses
   */
  private handleAnalysisError(response: Response): Either<any, AnalysisResult> {
    if (response.status >= 400 && response.status < 500) {
      return EitherModule.left(new AnalyzesValidationError("Validation error"));
    }
    return EitherModule.left(
      new AnalyzesServerError(`Server error: ${response.status}`, response.status)
    );
  }

  /**
   * Map backend response to AnalysisResult
   * Expected format: { statusCode: 200, data: { projectId, executedAt, duration, output }, message }
   * Handles both NestJS envelope format and legacy format
   *
   * NestJS Backend Contract:
   * ```json
   * {
   *   "statusCode": 200,
   *   "data": {
   *     "projectId": "550e8400-e29b-41d4-a716-446655440000",
   *     "executedAt": "2026-01-27T10:30:00.000Z",
   *     "duration": 1234,
   *     "output": "{\n  \"metrics\": {...}\n}"
   *   },
   *   "message": "Analysis completed successfully"
   * }
   * ```
   *
   * @param data - Raw response from backend
   * @returns Either<AnalyzesValidationError, AnalysisResult>
   */
  private mapToAnalysisResult(data: any): Either<any, AnalysisResult> {
    // Check for the backend response format: { statusCode, data: { ... }, message }
    if (
      data &&
      typeof data === "object" &&
      data.data &&
      typeof data.data === "object" &&
      "output" in data.data
    ) {
      const backendData = data.data;
      const result: AnalysisResult = {
        status: "success",
        output:
          typeof backendData.output === "string"
            ? backendData.output
            : JSON.stringify(backendData.output, null, 2),
        metadata: {
          duration: backendData.duration,
          executedAt: backendData.executedAt,
          projectId: backendData.projectId,
        },
      };
      console.log("[HttpAnalyzesService] Successfully parsed NestJS envelope format");
      return EitherModule.right(result);
    }

    // Legacy check or unexpected format
    if (
      typeof data === "object" &&
      data !== null &&
      "status" in data &&
      (data.status === "success" || data.status === "error")
    ) {
      console.log("[HttpAnalyzesService] Parsed legacy format");
      return EitherModule.right(data as AnalysisResult);
    }

    console.error(
      "Invalid analysis result format. Expected envelope with data. Received:",
      JSON.stringify(data, null, 2)
    );
    return EitherModule.left(new AnalyzesValidationError("Invalid analysis result format"));
  }

  /**
   * Handle network and timeout errors
   */
  private handleAnalysisNetworkError(error: unknown): Either<any, AnalysisResult> {
    if (error instanceof Error && error.name === "AbortError") {
      return EitherModule.left(new AnalyzesTimeout("Analysis request timed out"));
    }
    if (error instanceof TypeError) {
      return EitherModule.left(new AnalyzesNetworkError(`Network error: ${error.message}`, error));
    }
    console.error("HttpAnalyzesService.runAnalysis error:", error);
    return EitherModule.left(new AnalyzesNetworkError("Unknown error occurred"));
  }
}
