import useSWRMutation from "swr/mutation";
import type { AnalysisResult, SerializedResult } from "@/app/actions/analysis";
import { runProjectAnalysis } from "@/app/actions/analysis";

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
      throw new Error(result.error?.message || "Failed to run analysis");
    }

    return result.data || null;
  });

  return {
    trigger,
    isMutating,
    data: data || null,
    error: error?.message || null,
    reset,
  };
}
