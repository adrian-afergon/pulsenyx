import { describe, expect, it } from "vitest";
import { Analysis } from "../Analysis.js";
import { ProjectId } from "../ProjectId.js";

describe("Analysis Value Object", () => {
  it("should create Analysis from valid input", () => {
    const projectIdResult = ProjectId.create("project-123");
    expect(projectIdResult.isRight()).toBe(true);
    const projectId = projectIdResult.value;

    const now = new Date();
    const output = {
      projectId: "project-123",
      status: "completed",
      metrics: {
        totalDataPoints: 100,
        averageValue: 42.5,
      },
      analyzedAt: now.toISOString(),
    };

    const result = Analysis.create(projectId, now, 1000, output);

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      const analysis = result.value;
      expect(analysis.projectId.value).toBe("project-123");
      expect(analysis.duration).toBe(1000);
      expect(analysis.output).toEqual(output);
    }
  });

  it("should reject null output", () => {
    const projectIdResult = ProjectId.create("project-123");
    expect(projectIdResult.isRight()).toBe(true);
    const projectId = projectIdResult.value;
    const now = new Date();

    const result = Analysis.create(projectId, now, 1000, null as any);

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      const error = result.value;
      expect(error.name).toBe("InvalidAnalysisOutputError");
    }
  });

  it("should reject array output", () => {
    const projectIdResult = ProjectId.create("project-123");
    expect(projectIdResult.isRight()).toBe(true);
    const projectId = projectIdResult.value;
    const now = new Date();

    const result = Analysis.create(projectId, now, 1000, [] as any);

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      const error = result.value;
      expect(error.name).toBe("InvalidAnalysisOutputError");
    }
  });

  it("should parse Python JSON output successfully", () => {
    const projectIdResult = ProjectId.create("project-456");
    expect(projectIdResult.isRight()).toBe(true);
    const projectId = projectIdResult.value;

    const pythonOutput = JSON.stringify({
      projectId: "project-456",
      status: "completed",
      metrics: {
        totalDataPoints: 150,
        averageValue: 55.5,
      },
      analyzedAt: new Date().toISOString(),
    });

    const result = Analysis.fromPythonOutput(projectId, pythonOutput);

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      const analysis = result.value;
      expect(analysis.projectId.value).toBe("project-456");
      expect(analysis.output.status).toBe("completed");
    }
  });

  it("should reject malformed JSON output", () => {
    const projectIdResult = ProjectId.create("project-789");
    expect(projectIdResult.isRight()).toBe(true);
    const projectId = projectIdResult.value;

    const result = Analysis.fromPythonOutput(projectId, "invalid json {");

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      const error = result.value;
      expect(error.name).toBe("InvalidAnalysisOutputError");
      expect(error.message).toContain("Failed to parse");
      expect(error.message).toContain("invalid json {");
    }
  });

  it("should convert Analysis to DTO", () => {
    const projectIdResult = ProjectId.create("project-dto");
    expect(projectIdResult.isRight()).toBe(true);
    const projectId = projectIdResult.value;

    const now = new Date();
    const output = {
      status: "completed",
      value: 42,
    };

    const analysisResult = Analysis.create(projectId, now, 500, output);
    expect(analysisResult.isRight()).toBe(true);

    if (analysisResult.isRight()) {
      const analysis = analysisResult.value;
      const dto = analysis.toDTO();

      expect(dto.projectId).toBe("project-dto");
      expect(dto.duration).toBe(500);
      expect(dto.output).toEqual(output);
      expect(dto.executedAt).toBe(now.toISOString());
    }
  });
});
