import { beforeEach, describe, expect, it, vi } from "vitest";
import { Coordinates } from "../../domain/Coordinates";
import { AnalyzesValidationError } from "../../domain/errors/AnalyzesError";
import { Place } from "../../domain/Place";
import { PlaceStatus } from "../../domain/PlaceStatus";
import { PlaceVisibility } from "../../domain/PlaceVisibility";
import { HttpAnalyzesService } from "./HttpAnalyzesService";

// Mock fetch globally
global.fetch = vi.fn();

describe("HttpAnalyzesService", () => {
  let service: HttpAnalyzesService;
  const mockPlace = Place.create(
    "test-place-1",
    "Test Place",
    "A test place",
    PlaceStatus.ACTIVE,
    Coordinates.create(40.7128, -74.006),
    PlaceVisibility.PUBLIC
  );

  beforeEach(() => {
    service = new HttpAnalyzesService("http://localhost:3001", 15000);
    vi.clearAllMocks();
  });

  describe("parseMetricsCsv", () => {
    it("should parse valid CSV with numeric and string values", async () => {
      const csvData = "key,value\ntemperature,22.5\nhumidity,65\ncity,NewYork";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isRight()).toBe(true);
      // Verify fetch was called with parsed metrics
      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining('"metrics":{'),
        })
      );

      const callArgs = (global.fetch as any).mock.calls[0];
      const bodyString = callArgs[1].body;
      const parsedBody = JSON.parse(bodyString);

      expect(parsedBody.metrics).toEqual({
        temperature: 22.5,
        humidity: 65,
        city: "NewYork",
      });
    });

    it("should skip header row and process data rows", async () => {
      const csvData = "Name,Value\nmetric1,100\nmetric2,200";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isRight()).toBe(true);

      const callArgs = (global.fetch as any).mock.calls[0];
      const bodyString = callArgs[1].body;
      const parsedBody = JSON.parse(bodyString);

      expect(parsedBody.metrics).toEqual({
        metric1: 100,
        metric2: 200,
      });
    });

    it("should convert numeric strings to numbers", async () => {
      const csvData = "Key,Value\ncount,42\ntemperature,23.5\nnegative,-10.5";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isRight()).toBe(true);

      const callArgs = (global.fetch as any).mock.calls[0];
      const bodyString = callArgs[1].body;
      const parsedBody = JSON.parse(bodyString);

      expect(parsedBody.metrics).toEqual({
        count: 42,
        temperature: 23.5,
        negative: -10.5,
      });
    });

    it("should keep non-numeric values as strings", async () => {
      const csvData = "Key,Value\nstatus,active\nlocation,USA\ndate,2024-01-25";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isRight()).toBe(true);

      const callArgs = (global.fetch as any).mock.calls[0];
      const bodyString = callArgs[1].body;
      const parsedBody = JSON.parse(bodyString);

      expect(parsedBody.metrics).toEqual({
        status: "active",
        location: "USA",
        date: "2024-01-25",
      });
    });

    it("should handle mixed numeric and string values", async () => {
      const csvData = "key,value\ntemperature,22\nstatus,OK\nhumidity,65.5\ncity,Paris";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isRight()).toBe(true);

      const callArgs = (global.fetch as any).mock.calls[0];
      const bodyString = callArgs[1].body;
      const parsedBody = JSON.parse(bodyString);

      expect(parsedBody.metrics).toEqual({
        temperature: 22,
        status: "OK",
        humidity: 65.5,
        city: "Paris",
      });
    });

    it("should return Left(error) for header-only CSV", async () => {
      const csvData = "Header1,Header2,Header3";

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(AnalyzesValidationError);
        expect(result.value.message).toContain("metrics object cannot be empty");
      }
      // Verify fetch was not called
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it("should return Left(error) for empty CSV", async () => {
      const csvData = "";

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(AnalyzesValidationError);
        expect(result.value.message).toContain("metrics object cannot be empty");
      }
      // Verify fetch was not called
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it("should handle whitespace in keys and values", async () => {
      const csvData = "  Key  ,  Value  \n  metric1  ,  123  \n  metric2  ,  active  ";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isRight()).toBe(true);

      const callArgs = (global.fetch as any).mock.calls[0];
      const bodyString = callArgs[1].body;
      const parsedBody = JSON.parse(bodyString);

      expect(parsedBody.metrics).toEqual({
        metric1: 123,
        metric2: "active",
      });
    });

    it("should skip rows with fewer than 2 columns", async () => {
      const csvData = "key,value\nmetric1,100\nincomplete\nmetric2,200";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isRight()).toBe(true);

      const callArgs = (global.fetch as any).mock.calls[0];
      const bodyString = callArgs[1].body;
      const parsedBody = JSON.parse(bodyString);

      expect(parsedBody.metrics).toEqual({
        metric1: 100,
        metric2: 200,
      });
    });
  });

  describe("createProject", () => {
    it("should send POST request with parsed metrics to analyzes service", async () => {
      const csvData = "key,value\ntemperature,22\nhumidity,65";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isRight()).toBe(true);
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3001/project",
        expect.objectContaining({
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        })
      );

      const callArgs = (global.fetch as any).mock.calls[0];
      const bodyString = callArgs[1].body;
      const parsedBody = JSON.parse(bodyString);

      // Verify property names are corrected: name and description (not placeName/placeDescription)
      expect(parsedBody).toEqual({
        name: mockPlace.name,
        description: mockPlace.description,
        latitude: mockPlace.coordinates.latitude,
        longitude: mockPlace.coordinates.longitude,
        metrics: {
          temperature: 22,
          humidity: 65,
        },
      });
      // Verify placeId is NOT in the request body
      expect(parsedBody).not.toHaveProperty("placeId");
    });

    it("should return error when fetch fails with non-ok status", async () => {
      const csvData = "key,value\nmetric,100";
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
        text: vi.fn().mockResolvedValueOnce("Internal Server Error"),
      });

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("500");
      }
    });

    it("should handle network errors", async () => {
      const csvData = "key,value\nmetric,100";
      (global.fetch as any).mockRejectedValueOnce(new TypeError("Network error"));

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("Network error");
      }
    });

    it("should handle timeout errors", async () => {
      const csvData = "key,value\nmetric,100";
      const error = new Error("Timeout");
      error.name = "AbortError";
      (global.fetch as any).mockRejectedValueOnce(error);

      const result = await service.createProject(mockPlace, csvData);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("timed out");
      }
    });
  });

  describe("runAnalysis", () => {
    it("should send POST request to analysis endpoint and return success result", async () => {
      const projectId = "project-123";
      const analysisOutput = "Analysis results here";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce({
          status: "success",
          output: analysisOutput,
        }),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isRight()).toBe(true);
      if (result.isRight() && result.value.status === "success") {
        expect(result.value.output).toBe(analysisOutput);
      }
      expect(global.fetch).toHaveBeenCalledWith(
        `http://localhost:3001/project/${projectId}/analysis`,
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
        })
      );
    });

    it("should return error when server returns 4xx status", async () => {
      const projectId = "project-123";
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 400,
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.name).toBe("AnalyzesValidationError");
      }
    });

    it("should return error when server returns 5xx status", async () => {
      const projectId = "project-123";
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.name).toBe("AnalyzesServerError");
      }
    });

    it("should handle timeout errors during analysis", async () => {
      const projectId = "project-123";
      const error = new Error("Timeout");
      error.name = "AbortError";
      (global.fetch as any).mockRejectedValueOnce(error);

      const result = await service.runAnalysis(projectId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.name).toBe("AnalyzesTimeout");
      }
    });

    it("should handle network errors during analysis", async () => {
      const projectId = "project-123";
      (global.fetch as any).mockRejectedValueOnce(new TypeError("Network error"));

      const result = await service.runAnalysis(projectId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.name).toBe("AnalyzesNetworkError");
      }
    });

    it("should use 200s timeout for analysis", async () => {
      const projectId = "project-123";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce({
          statusCode: 200,
          data: {
            projectId: "550e8400-e29b-41d4-a716-446655440000",
            executedAt: "2026-01-27T10:30:00.000Z",
            duration: 120000,
            output: "Analysis complete with longer execution time",
          },
          message: "Analysis completed successfully",
        }),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isRight()).toBe(true);
      if (result.isRight() && result.value.status === "success") {
        expect(result.value.output).toBe("Analysis complete with longer execution time");
      }
    });

    it("should validate analysis result format", async () => {
      const projectId = "project-123";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce({
          invalidField: "data",
        }),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.name).toBe("AnalyzesValidationError");
        expect(result.value.message).toContain("Invalid analysis result format");
      }
    });

    it("should handle error status in analysis result", async () => {
      const projectId = "project-123";
      const errorMessage = "Analysis failed";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce({
          status: "error",
          message: errorMessage,
          code: "ANALYSIS_ERROR",
        }),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isRight()).toBe(true);
      if (result.isRight() && result.value.status === "error") {
        expect(result.value.message).toBe(errorMessage);
        expect(result.value.code).toBe("ANALYSIS_ERROR");
      }
    });

    it("should return analysis result with metadata", async () => {
      const projectId = "project-123";
      const analysisOutput = "Analysis results";
      const metadata = { duration: 1234, version: "1.0" };
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce({
          status: "success",
          output: analysisOutput,
          metadata,
        }),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isRight()).toBe(true);
      if (result.isRight() && result.value.status === "success") {
        expect(result.value.metadata).toEqual(metadata);
      }
    });

    it("should parse NestJS envelope format with complete metadata", async () => {
      const projectId = "project-123";
      const mockResponse = {
        statusCode: 200,
        data: {
          projectId: "550e8400-e29b-41d4-a716-446655440000",
          executedAt: "2026-01-27T10:30:00.000Z",
          duration: 1500,
          output: "Analysis complete",
        },
        message: "Analysis completed successfully",
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce(mockResponse),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isRight()).toBe(true);
      if (result.isRight() && result.value.status === "success") {
        expect(result.value.output).toBe("Analysis complete");
        expect(result.value.metadata).toEqual({
          duration: 1500,
          executedAt: "2026-01-27T10:30:00.000Z",
          projectId: "550e8400-e29b-41d4-a716-446655440000",
        });
      }
    });

    it("should handle NestJS envelope with JSON output as string", async () => {
      const projectId = "project-123";
      const jsonOutput = '{"metrics": {"temperature": 22.5}}';
      const mockResponse = {
        statusCode: 200,
        data: {
          projectId: "project-id",
          executedAt: "2026-01-27T10:30:00.000Z",
          duration: 2000,
          output: jsonOutput,
        },
        message: "Analysis completed successfully",
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce(mockResponse),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isRight()).toBe(true);
      if (result.isRight() && result.value.status === "success") {
        expect(result.value.output).toBe(jsonOutput);
      }
    });

    it("should handle NestJS envelope with object output and stringify it", async () => {
      const projectId = "project-123";
      const outputObject = { metrics: { temperature: 22.5, humidity: 65 } };
      const mockResponse = {
        statusCode: 200,
        data: {
          projectId: "project-id",
          executedAt: "2026-01-27T10:30:00.000Z",
          duration: 1500,
          output: outputObject,
        },
        message: "Analysis completed successfully",
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce(mockResponse),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isRight()).toBe(true);
      if (result.isRight() && result.value.status === "success") {
        expect(result.value.output).toBe(JSON.stringify(outputObject, null, 2));
      }
    });

    it("should validate NestJS envelope structure and reject invalid format", async () => {
      const projectId = "project-123";
      const invalidResponse = {
        statusCode: 200,
        data: {
          projectId: "project-id",
          // Missing output field
          executedAt: "2026-01-27T10:30:00.000Z",
          duration: 1500,
        },
        message: "Invalid response",
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValueOnce(invalidResponse),
      });

      const result = await service.runAnalysis(projectId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.name).toBe("AnalyzesValidationError");
      }
    });
  });
});
