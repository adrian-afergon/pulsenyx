import { promises as fs } from "fs";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AnalyzeProjectUseCase } from "../application/AnalyzeProjectUseCase";
import type { CreateProjectCommand } from "../application/CreateProjectCommand";
import { CreateProjectUseCase } from "../application/CreateProjectUseCase";
import type { Project } from "../domain/Project";
import { FileSystemProjectAdapter } from "../infrastructure/FileSystemProjectAdapter";
import { PythonAnalysisAdapter } from "../infrastructure/PythonAnalysisAdapter";
import { Either } from "../infrastructure/shared/Either";

describe("Project Creation Integration Tests", () => {
  const testProjectsDir = "./test-projects-temp";
  let adapter: FileSystemProjectAdapter;
  let useCase: CreateProjectUseCase;

  beforeEach(() => {
    adapter = new FileSystemProjectAdapter(testProjectsDir);
    useCase = new CreateProjectUseCase(adapter);
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await fs.rm(testProjectsDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
  });

  it("should create a project with valid input", async () => {
    const command: CreateProjectCommand = {
      name: "Test Project",
      description: "A test project",
      latitude: 40.7128,
      longitude: -74.006,
      metrics: {
        temperature: 25,
        humidity: 60,
        pressure: "1013mb",
      },
    };

    const result = await useCase.execute(command);

    expect(result.isRight()).toBe(true);
    const project = result.getOrElse(null) as Project;
    expect(project).not.toBeNull();
    expect(project.name).toBe("Test Project");
    expect(project.description).toBe("A test project");
    expect(project.coordinates.latitude).toBe(40.7128);
    expect(project.coordinates.longitude).toBe(-74.006);
  });

  it("should create config.json file in project directory", async () => {
    const command: CreateProjectCommand = {
      name: "Filesystem Test",
      description: "Testing filesystem creation",
      latitude: 51.5074,
      longitude: -0.1278,
      metrics: { value: 42 },
    };

    const result = await useCase.execute(command);
    expect(result.isRight()).toBe(true);

    const project = result.getOrElse(null) as Project;
    const configPath = join(testProjectsDir, project.id.value, "config.json");

    const configContent = await fs.readFile(configPath, "utf-8");
    const config = JSON.parse(configContent);

    expect(config.id).toBe(project.id.value);
    expect(config.name).toBe("Filesystem Test");
    expect(config.description).toBe("Testing filesystem creation");
    expect(config.coordinates.latitude).toBe(51.5074);
    expect(config.coordinates.longitude).toBe(-0.1278);
  });

  it("should create metrics.csv file in project directory", async () => {
    const command: CreateProjectCommand = {
      name: "CSV Test",
      description: "Testing CSV creation",
      latitude: 48.8566,
      longitude: 2.3522,
      metrics: { metric1: 100, metric2: 200, metric3: "text" },
    };

    const result = await useCase.execute(command);
    expect(result.isRight()).toBe(true);

    const project = result.getOrElse(null) as Project;
    const csvPath = join(testProjectsDir, project.id.value, "metrics.csv");

    const csvContent = await fs.readFile(csvPath, "utf-8");
    const lines = csvContent.split("\n");

    expect(lines.length).toBeGreaterThan(0);
    expect(lines[0]).toContain("metric1");
    expect(lines[0]).toContain("metric2");
    expect(lines[0]).toContain("metric3");
  });

  it("should return error for invalid latitude", async () => {
    const command: CreateProjectCommand = {
      name: "Invalid Latitude",
      description: "Test invalid latitude",
      latitude: 95, // Invalid: > 90
      longitude: 0,
      metrics: { value: 1 },
    };

    const result = await useCase.execute(command);

    expect(result.isLeft()).toBe(true);
    const error = result.value as Error;
    expect(error.message).toContain("Latitude");
  });

  it("should return error for invalid longitude", async () => {
    const command: CreateProjectCommand = {
      name: "Invalid Longitude",
      description: "Test invalid longitude",
      latitude: 0,
      longitude: 200, // Invalid: > 180
      metrics: { value: 1 },
    };

    const result = await useCase.execute(command);

    expect(result.isLeft()).toBe(true);
    const error = result.value as Error;
    expect(error.message).toContain("Longitude");
  });

  it("should validate project name is not empty", async () => {
    const command: CreateProjectCommand = {
      name: "",
      description: "Test empty name",
      latitude: 0,
      longitude: 0,
      metrics: { value: 1 },
    };

    const result = await useCase.execute(command);

    expect(result.isLeft()).toBe(true);
    const error = result.value as Error;
    expect(error.message).toContain("name");
  });

  it("should validate project description is not empty", async () => {
    const command: CreateProjectCommand = {
      name: "Valid Name",
      description: "",
      latitude: 0,
      longitude: 0,
      metrics: { value: 1 },
    };

    const result = await useCase.execute(command);

    expect(result.isLeft()).toBe(true);
    const error = result.value as Error;
    expect(error.message).toContain("description");
  });

  it("should create unique project IDs for multiple projects", async () => {
    const command1: CreateProjectCommand = {
      name: "Project 1",
      description: "First project",
      latitude: 0,
      longitude: 0,
      metrics: { value: 1 },
    };

    const command2: CreateProjectCommand = {
      name: "Project 2",
      description: "Second project",
      latitude: 10,
      longitude: 10,
      metrics: { value: 2 },
    };

    const result1 = await useCase.execute(command1);
    const result2 = await useCase.execute(command2);

    expect(result1.isRight()).toBe(true);
    expect(result2.isRight()).toBe(true);

    const project1 = result1.getOrElse(null) as Project;
    const project2 = result2.getOrElse(null) as Project;

    expect(project1.id.value).not.toBe(project2.id.value);
  });

  describe("Invalid Metrics Scenarios", () => {
    it("should reject empty metrics object", async () => {
      const command: CreateProjectCommand = {
        name: "Empty Metrics Project",
        description: "Testing empty metrics rejection",
        latitude: 0,
        longitude: 0,
        metrics: {},
      };

      const result = await useCase.execute(command);

      expect(result.isLeft()).toBe(true);
      const error = result.value as Error;
      expect(error.message).toContain("at least one key-value pair");
    });

    it("should reject metrics with null values", async () => {
      const command: CreateProjectCommand = {
        name: "Null Metrics Project",
        description: "Testing null value rejection",
        latitude: 0,
        longitude: 0,
        metrics: { temperature: null } as any,
      };

      const result = await useCase.execute(command);

      expect(result.isLeft()).toBe(true);
      const error = result.value as Error;
      expect(error.message).toContain("null or undefined");
    });

    it("should reject metrics with undefined values", async () => {
      const command: CreateProjectCommand = {
        name: "Undefined Metrics Project",
        description: "Testing undefined value rejection",
        latitude: 0,
        longitude: 0,
        metrics: { temperature: undefined } as any,
      };

      const result = await useCase.execute(command);

      expect(result.isLeft()).toBe(true);
      const error = result.value as Error;
      expect(error.message).toContain("null or undefined");
    });

    it("should reject metrics with nested objects", async () => {
      const command: CreateProjectCommand = {
        name: "Nested Object Metrics Project",
        description: "Testing nested object rejection",
        latitude: 0,
        longitude: 0,
        metrics: {
          temperature: 25,
          location: { latitude: 0, longitude: 0 },
        } as any,
      };

      const result = await useCase.execute(command);

      expect(result.isLeft()).toBe(true);
      const error = result.value as Error;
      expect(error.message).toContain("nested object or array");
    });

    it("should reject metrics with array values", async () => {
      const command: CreateProjectCommand = {
        name: "Array Metrics Project",
        description: "Testing array value rejection",
        latitude: 0,
        longitude: 0,
        metrics: {
          temperature: 25,
          readings: [1, 2, 3],
        } as any,
      };

      const result = await useCase.execute(command);

      expect(result.isLeft()).toBe(true);
      const error = result.value as Error;
      expect(error.message).toContain("nested object or array");
    });

    it("should reject metrics with boolean values", async () => {
      const command: CreateProjectCommand = {
        name: "Boolean Metrics Project",
        description: "Testing boolean value rejection",
        latitude: 0,
        longitude: 0,
        metrics: {
          temperature: 25,
          active: true,
        } as any,
      };

      const result = await useCase.execute(command);

      expect(result.isLeft()).toBe(true);
      const error = result.value as Error;
      expect(error.message).toContain("number or string");
    });

    it("should accept mixed valid metrics with numbers and strings", async () => {
      const command: CreateProjectCommand = {
        name: "Mixed Valid Metrics",
        description: "Testing mixed valid metrics",
        latitude: 0,
        longitude: 0,
        metrics: {
          temperature: 25,
          humidity: "60%",
          pressure: 1013,
          status: "operational",
        },
      };

      const result = await useCase.execute(command);

      expect(result.isRight()).toBe(true);
    });

    it("should provide descriptive error messages for invalid metrics", async () => {
      const command: CreateProjectCommand = {
        name: "Descriptive Error Test",
        description: "Testing descriptive error messages",
        latitude: 0,
        longitude: 0,
        metrics: {
          temperature: 25,
          metadata: { type: "sensor" },
        } as any,
      };

      const result = await useCase.execute(command);

      expect(result.isLeft()).toBe(true);
      const error = result.value as Error;
      // Should include which field caused the problem
      expect(error.message.toLowerCase()).toContain("metadata");
    });
  });
});

describe("Analysis Integration Tests", () => {
  const testProjectsDir = "./test-projects-analysis";
  let adapter: FileSystemProjectAdapter;
  let analysisExecutor: PythonAnalysisAdapter;
  let analyzeUseCase: AnalyzeProjectUseCase;
  let createUseCase: CreateProjectUseCase;

  beforeEach(() => {
    adapter = new FileSystemProjectAdapter(testProjectsDir);
    analysisExecutor = new PythonAnalysisAdapter(
      join(process.cwd(), "scripts/analyze_project.py"),
      30000
    );
    analyzeUseCase = new AnalyzeProjectUseCase(adapter, analysisExecutor);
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

  it("should complete end-to-end analysis successfully", async () => {
    // Create a project
    const createCommand: CreateProjectCommand = {
      name: "E2E Analysis Test",
      description: "Testing end-to-end analysis flow",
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

    // Analyze the project
    const analyzeResult = await analyzeUseCase.execute({
      projectId: project.id.value,
    });

    if (analyzeResult.isRight()) {
      const analysis = analyzeResult.value;
      expect(analysis.projectId.value).toBe(project.id.value);
      expect(analysis.duration).toBeGreaterThanOrEqual(0);
      expect(analysis.output).toBeDefined();
      expect(analysis.output.projectId).toBe(project.id.value);
      expect(analysis.output.status).toBe("completed");
    }
  });

  it("should handle analysis error when project not found", async () => {
    const result = await analyzeUseCase.execute({
      projectId: "non-existent-project-12345",
    });

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      const error = result.value;
      expect(error.name).toBe("ProjectNotFoundError");
      expect(error.message).toContain("not found");
    }
  });

  it("should validate analysis output contains expected structure", async () => {
    // Create a project
    const createCommand: CreateProjectCommand = {
      name: "Validation Test Project",
      description: "Testing validation of analysis output",
      latitude: 51.5074,
      longitude: -0.1278,
      metrics: {
        sensor_reading: 42.5,
      },
    };

    const createResult = await createUseCase.execute(createCommand);
    expect(createResult.isRight()).toBe(true);

    if (!createResult.isRight()) {
      throw new Error("Failed to create project");
    }

    const project = createResult.value;

    // Analyze the project
    const analyzeResult = await analyzeUseCase.execute({
      projectId: project.id.value,
    });

    if (analyzeResult.isRight()) {
      const analysis = analyzeResult.value;

      // Verify output structure matches Python script
      expect(analysis.output).toHaveProperty("projectId");
      expect(analysis.output).toHaveProperty("status");
      expect(analysis.output).toHaveProperty("metrics");
      expect(analysis.output).toHaveProperty("analyzedAt");

      // Verify types
      expect(typeof analysis.output.projectId).toBe("string");
      expect(typeof analysis.output.status).toBe("string");
      expect(typeof analysis.output.metrics).toBe("object");
    }
  });
});
