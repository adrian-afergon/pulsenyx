"use server";

import { auth } from "@/auth";
import type { AnalysisResult } from "@/domain/types";
import { HttpAnalyzesService } from "@/infrastructure/adapters/HttpAnalyzesService";
import type { SerializedResult } from "@/infrastructure/serialization";

/**
 * Server Action to run project analysis
 * Validates session, calls analyzes service, and returns serialized result
 */
export async function runProjectAnalysis(
  projectId: string
): Promise<SerializedResult<AnalysisResult>> {
  // Validate session
  const session = await auth();
  if (!session?.user?.id) {
    return {
      success: false,
      error: {
        message: "Unauthorized: Session not found",
        name: "AuthError",
      },
    };
  }

  try {
    // Instantiate service
    const analyzesService = new HttpAnalyzesService();

    // Call analysis
    const result = await analyzesService.runAnalysis(projectId);

    // Serialize Either result
    if (result.isRight()) {
      return {
        success: true,
        data: result.value,
      };
    }

    return {
      success: false,
      error: {
        message: result.value.message,
        name: result.value.name,
      },
    };
  } catch (error) {
    if (error instanceof Error) {
      return {
        success: false,
        error: {
          message: error.message,
          name: error.name,
        },
      };
    }
    return {
      success: false,
      error: {
        message: "Failed to run analysis",
        name: "UnknownError",
      },
    };
  }
}

// Export types for client code
export type { AnalysisResult } from "@/domain/types";
export type { SerializedResult } from "@/infrastructure/serialization";
