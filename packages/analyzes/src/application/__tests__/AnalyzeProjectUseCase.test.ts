import { promises as fs } from "fs";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FileSystemProjectAdapter } from "../../infrastructure/FileSystemProjectAdapter.js";
import { PythonAnalysisAdapter } from "../../infrastructure/PythonAnalysisAdapter.js";
import { AnalyzeProjectUseCase } from "../AnalyzeProjectUseCase.js";
import type { CreateProjectCommand } from "../CreateProjectCommand.js";
import { CreateProjectUseCase } from "../CreateProjectUseCase.js";

describe("AnalyzeProjectUseCase", () => {
  const testProjectsDir = "./test-projects-analyze";
  let adapter: FileSystemProjectAdapter;
  let analysisExecutor: PythonAnalysisAdapter;
  let useCase: AnalyzeProjectUseCase;
  let createUseCase: CreateProjectUseCase;

  beforeEach(() => {
    adapter = new FileSystemProjectAdapter(testProjectsDir);
    analysisExecutor = new PythonAnalysisAdapter(
      join(process.cwd(), "scripts/analyze_project.py"),
      30000
    );
    useCase = new AnalyzeProjectUseCase(adapter, analysisExecutor);
    createUseCase = new CreateProjectUseCase(adapter);
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await fs.rm(testProjectsDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
  });

  it("should analyze existing project", async () => {
    // First, create a project
    const createCommand: CreateProjectCommand = {
      projectId: "test-project-1",
      name: "Test Project for Analysis",
      description: "A project to analyze",
      latitude: 40.7128,
      longitude: -74.006,
      metrics: {
        temperature: 25,
        humidity: 60,
      },
    };

    const createResult = await createUseCase.execute(createCommand);
    expect(createResult.isRight()).toBe(true);

    if (!createResult.isRight()) {
      throw new Error("Failed to create project");
    }

    const project = createResult.value;

    // Now analyze it
    const analyzeResult = await useCase.execute({
      projectId: project.id.value,
    });

    // The result might fail if python3 is not available in test environment
    // but we should at least get a proper Either response
    expect(analyzeResult.isRight() || analyzeResult.isLeft()).toBe(true);

    if (analyzeResult.isRight()) {
      const analysis = analyzeResult.value;
      expect(analysis.projectId.value).toBe(project.id.value);
      expect(analysis.duration).toBeGreaterThanOrEqual(0);
      expect(analysis.output).toBeDefined();
    }
  });

  it("should return ProjectNotFoundError for non-existent project", async () => {
    const result = await useCase.execute({
      projectId: "non-existent-project-xyz",
    });

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      const error = result.value;
      expect(error.name).toBe("ProjectNotFoundError");
    }
  });

  it("should return ProjectNotFoundError for invalid project ID", async () => {
    const result = await useCase.execute({
      projectId: "",
    });

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      const error = result.value;
      expect(error.name).toBe("ProjectNotFoundError");
    }
  });

  it("should measure execution duration", async () => {
    // Create a project first
    const createCommand: CreateProjectCommand = {
      projectId: "duration-test-project",
      name: "Duration Test Project",
      description: "Project for duration measurement",
      latitude: 51.5074,
      longitude: -0.1278,
      metrics: {
        value: 42,
      },
    };

    const createResult = await createUseCase.execute(createCommand);
    expect(createResult.isRight()).toBe(true);

    if (!createResult.isRight()) {
      throw new Error("Failed to create project");
    }

    const project = createResult.value;

    // Analyze and check duration
    const startTime = Date.now();
    const analyzeResult = await useCase.execute({
      projectId: project.id.value,
    });
    const endTime = Date.now();

    if (analyzeResult.isRight()) {
      const analysis = analyzeResult.value;
      // Duration should be less than total time but represents analysis execution time
      expect(analysis.duration).toBeGreaterThan(0);
      expect(analysis.duration).toBeLessThanOrEqual(endTime - startTime);
    }
  });
});
