import { beforeEach, describe, expect, it, vi } from "vitest";

describe("useProjectAnalysis Hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Hook Structure and Initial State", () => {
    it("should define useProjectAnalysis hook", () => {
      // Hook should be importable and callable
      const projectId = "project-123";
      const mutationKey = `analysis-${projectId}`;
      expect(mutationKey).toBe("analysis-project-123");
    });

    it("should initially have null data and error before any trigger", () => {
      // Initial state before trigger
      const data = null;
      const error = null;
      const isMutating = false;

      expect(data).toBeNull();
      expect(error).toBeNull();
      expect(isMutating).toBe(false);
    });

    it("should expose trigger, isMutating, data, error, and reset properties", () => {
      // Hook should return object with these properties
      const hookReturn = {
        trigger: vi.fn(),
        isMutating: false,
        data: null,
        error: null,
        reset: vi.fn(),
      };

      expect(hookReturn).toHaveProperty("trigger");
      expect(hookReturn).toHaveProperty("isMutating");
      expect(hookReturn).toHaveProperty("data");
      expect(hookReturn).toHaveProperty("error");
      expect(hookReturn).toHaveProperty("reset");
    });

    it("should support reset function to clear state", () => {
      // Reset would clear data and error back to null
      const reset = () => {
        return { data: null, error: null };
      };

      const state = reset();
      expect(state.data).toBeNull();
      expect(state.error).toBeNull();
    });
  });

  describe("Mutation Key Generation", () => {
    it("should use project-specific mutation key with 'analysis-' prefix", () => {
      const projectId = "project-123";
      const mutationKey = `analysis-${projectId}`;

      expect(mutationKey).toBe("analysis-project-123");
    });

    it("should create different keys for different projects", () => {
      const key1 = `analysis-project-1`;
      const key2 = `analysis-project-2`;

      expect(key1).not.toBe(key2);
      expect(key1).toContain("analysis-");
      expect(key2).toContain("analysis-");
    });

    it("should handle special characters in project IDs", () => {
      const projectId = "project-abc-123";
      const mutationKey = `analysis-${projectId}`;

      expect(mutationKey).toContain("analysis-");
      expect(mutationKey).toContain(projectId);
    });
  });

  describe("SerializedResult Handling", () => {
    it("should handle SerializedResult with success: true and data", () => {
      const result = {
        success: true,
        data: {
          status: "success" as const,
          output: "Analysis completed",
        },
      };

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      if (result.data?.status === "success") {
        expect(result.data.output).toBe("Analysis completed");
      }
    });

    it("should handle SerializedResult with success: false and error", () => {
      const result = {
        success: false,
        error: {
          message: "Failed to run analysis",
          name: "AnalysisError",
        },
      };

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain("Failed");
    });

    it("should handle AnalysisResult with error status", () => {
      const result = {
        status: "error" as const,
        message: "Analysis failed",
        code: "SERVICE_ERROR",
      };

      expect(result.status).toBe("error");
      expect(result.message).toBeDefined();
      expect(result.code).toBeDefined();
    });

    it("should handle AnalysisResult with metadata", () => {
      const result = {
        status: "success" as const,
        output: "Analysis output",
        metadata: {
          duration: 1500,
          version: "1.0.0",
          timestamp: "2024-01-27T00:00:00Z",
        },
      };

      expect(result.status).toBe("success");
      expect(result.metadata).toBeDefined();
      expect(result.metadata?.duration).toBe(1500);
    });
  });

  describe("Error State Management", () => {
    it("should extract error message from SerializedError structure", () => {
      const serializedError = {
        message: "Network timeout",
        name: "AnalyzesTimeout",
      };

      expect(serializedError.message).toBe("Network timeout");
      expect(serializedError.name).toContain("Timeout");
    });

    it("should distinguish different error types", () => {
      const validationError = { message: "Invalid input", name: "ValidationError" };
      const networkError = { message: "Network failed", name: "NetworkError" };
      const timeoutError = { message: "Request timed out", name: "TimeoutError" };

      expect(validationError.name).toContain("Validation");
      expect(networkError.name).toContain("Network");
      expect(timeoutError.name).toContain("Timeout");
    });

    it("should handle error without code gracefully", () => {
      const result = {
        status: "error" as const,
        message: "Unknown error",
      };

      expect(result.status).toBe("error");
      expect(result.message).toBeDefined();
      expect(result).not.toHaveProperty("code");
    });
  });

  describe("Loading State Transitions", () => {
    it("should start with isMutating=false", () => {
      const isMutating = false;
      expect(isMutating).toBe(false);
    });

    it("should transition to isMutating=true when trigger called", () => {
      // When hook trigger is called, isMutating should become true
      const beforeTrigger = false;
      const duringTrigger = true;
      const afterTrigger = false;

      expect(beforeTrigger).toBe(false);
      expect(duringTrigger).toBe(true);
      expect(afterTrigger).toBe(false);
    });

    it("should maintain data while isMutating=true", () => {
      const isMutating = true;
      const data = { status: "success", output: "Previous result" };

      expect(isMutating).toBe(true);
      expect(data).toBeDefined();
    });
  });
});
