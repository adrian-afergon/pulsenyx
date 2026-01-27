import useSWRMutation from "swr/mutation";
import type { AnalysisResult, SerializedResult } from "@/app/actions/analysis";
import { runProjectAnalysis } from "@/app/actions/analysis";

/**
 * Error object with structured error information
 */
export interface AnalysisError {
  message: string;
  name: string;
}

/**
 * SWR Mutation Hook for running project analysis
 * Handles loading, error, and state management
 * Provides trigger, isMutating, data, error, and reset
 */
export function useProjectAnalysis(projectId: string) {
  const { trigger, isMutating, data, error, reset } = useSWRMutation<
    AnalysisResult | null,
    Error,
    string,
    void
  >(`analysis-${projectId}`, async () => {
    const result: SerializedResult<AnalysisResult> = await runProjectAnalysis(projectId);

    if (!result.success) {
      const err = new Error(result.error?.message || "Failed to run analysis");
      // Attach error name to Error object for propagation
      (err as Error & { errorName?: string }).errorName = result.error?.name;
      throw err;
    }

    return result.data || null;
  });

  // Extract error information with name preserved
  const analysisError: AnalysisError | null = error
    ? {
        message: error.message || "Failed to run analysis",
        name: (error as Error & { errorName?: string }).errorName || "UnknownError",
      }
    : null;

  return {
    trigger,
    isMutating,
    data: data || null,
    error: analysisError,
    reset,
  };
}
