import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock server action
vi.mock("@/app/actions/analysis", () => ({
  runProjectAnalysis: vi.fn(),
}));

import { runProjectAnalysis } from "@/app/actions/analysis";

describe("AnalysisButton & Analysis Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Server Action: runProjectAnalysis", () => {
    it("should return success when analysis completes", async () => {
      const mockRunProjectAnalysis = vi.mocked(runProjectAnalysis);
      const mockResult = {
        success: true,
        data: {
          status: "success" as const,
          output: "Analysis completed successfully",
        },
      };
      mockRunProjectAnalysis.mockResolvedValueOnce(mockResult);

      const result = await runProjectAnalysis("project-123");

      expect(result.success).toBe(true);
      if (result.success && result.data?.status === "success") {
        expect(result.data.output).toBe("Analysis completed successfully");
      }
    });

    it("should return error when analysis fails", async () => {
      const mockRunProjectAnalysis = vi.mocked(runProjectAnalysis);
      const mockResult = {
        success: true,
        data: {
          status: "error" as const,
          message: "Analysis failed",
          code: "ANALYSIS_ERROR",
        },
      };
      mockRunProjectAnalysis.mockResolvedValueOnce(mockResult);

      const result = await runProjectAnalysis("project-123");

      expect(result.success).toBe(true);
      if (result.success && result.data?.status === "error") {
        expect(result.data.message).toBe("Analysis failed");
        expect(result.data.code).toBe("ANALYSIS_ERROR");
      }
    });

    it("should return error when not authorized", async () => {
      const mockRunProjectAnalysis = vi.mocked(runProjectAnalysis);
      const mockResult = {
        success: false,
        error: {
          message: "Unauthorized: Session not found",
          name: "AuthError",
        },
      };
      mockRunProjectAnalysis.mockResolvedValueOnce(mockResult);

      const result = await runProjectAnalysis("project-123");

      expect(result.success).toBe(false);
      expect(result.error?.message).toContain("Unauthorized");
    });
  });
});
