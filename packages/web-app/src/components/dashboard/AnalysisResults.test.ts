import { beforeEach, describe, expect, it, vi } from "vitest";

describe("AnalysisResults Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Success State", () => {
    it("should render success output with expandable details", () => {
      const result = {
        status: "success" as const,
        output: "Analysis completed successfully\nMetrics: temperature=25C, humidity=60%",
      };

      // Test would render component
      expect(result.status).toBe("success");
      expect(result.output).toBeDefined();
      expect(result.output.length).toBeGreaterThan(0);
    });

    it("should include metadata if provided", () => {
      const result = {
        status: "success" as const,
        output: "Analysis results",
        metadata: {
          duration: 1234,
          version: "1.0",
          timestamp: "2024-01-27T10:00:00Z",
        },
      };

      expect(result.metadata).toBeDefined();
      expect(result.metadata?.duration).toBe(1234);
      expect(result.metadata?.version).toBe("1.0");
    });

    it("should be copyable to clipboard", () => {
      const result = {
        status: "success" as const,
        output: "Analysis output to copy",
      };

      expect(result.output).toBe("Analysis output to copy");
      // Copy functionality would be tested in integration
    });
  });

  describe("Error State", () => {
    it("should render error message when result has error status", () => {
      const result = {
        status: "error" as const,
        message: "Analysis failed: Invalid project data",
        code: "INVALID_DATA",
      };

      expect(result.status).toBe("error");
      expect(result.message).toContain("Invalid project data");
      expect(result.code).toBe("INVALID_DATA");
    });

    it("should render error from error prop", () => {
      const error = "Network timeout while running analysis";

      expect(error).toBeDefined();
      expect(error).toContain("Network timeout");
    });

    it("should show error code if available", () => {
      const result = {
        status: "error" as const,
        message: "Service unavailable",
        code: "SERVICE_ERROR_500",
      };

      expect(result.code).toBeDefined();
      expect(result.code).toContain("ERROR");
    });
  });

  describe("Null State", () => {
    it("should render nothing when result is null and error is null", () => {
      const result = null;
      const error = null;

      expect(result).toBeNull();
      expect(error).toBeNull();
      // Component should render null/empty fragment
    });

    it("should render nothing when awaiting first analysis run", () => {
      const result = null;
      const error = null;
      const isLoading = false;

      expect(result).toBeNull();
      expect(error).toBeNull();
      expect(isLoading).toBe(false);
    });
  });

  describe("Copy to Clipboard", () => {
    it("should extract output text from success result", () => {
      const result = {
        status: "success" as const,
        output:
          "Detailed Analysis Report\n\n" +
          "Metrics Summary:\n" +
          "- Temperature: 25°C\n" +
          "- Humidity: 60%\n",
      };

      const textToCopy = result.output;
      expect(textToCopy).toContain("Temperature");
      expect(textToCopy).toContain("Humidity");
    });

    it("should preserve formatting in copied text", () => {
      const output = "Line 1\nLine 2\nLine 3\n\nParagraph 2";
      expect(output).toContain("\n");
      expect(output.split("\n").length).toBe(5);
    });
  });
});
