import { Injectable } from "@nestjs/common";
import { Analysis } from "../domain/Analysis.js";
import {
  type AnalysisExecutionError,
  type AnalysisTimeoutError,
  type InvalidAnalysisOutputError,
  ProjectNotFoundError,
} from "../domain/errors/AnalysisError.js";
import { ProjectId } from "../domain/ProjectId.js";
import type { AnalysisExecutor } from "../domain/ports/AnalysisExecutor.js";
import type { ProjectRepository } from "../domain/ports/ProjectRepository.js";
import type { Either } from "../infrastructure/shared/Either.js";
import { Either as EitherModule } from "../infrastructure/shared/Either.js";
import type { AnalyzeProjectCommand } from "./AnalyzeProjectCommand.js";

/**
 * AnalyzeProjectUseCase
 * Orchestrates project analysis by validating project existence and executing analysis
 */
@Injectable()
export class AnalyzeProjectUseCase {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly analysisExecutor: AnalysisExecutor
  ) {}

  async execute(
    command: AnalyzeProjectCommand
  ): Promise<
    Either<
      | ProjectNotFoundError
      | AnalysisExecutionError
      | AnalysisTimeoutError
      | InvalidAnalysisOutputError,
      Analysis
    >
  > {
    // Create and validate ProjectId
    const projectIdResult = ProjectId.create(command.projectId);
    if (projectIdResult.isLeft()) {
      return EitherModule.left(new ProjectNotFoundError("Invalid project ID"));
    }
    const projectId = projectIdResult.value;

    // Check if project exists
    const projectResult = await this.projectRepository.findById(projectId);
    if (projectResult.isLeft()) {
      return EitherModule.left(
        new ProjectNotFoundError(`Project with ID ${projectId.value} not found`)
      );
    }

    // Execute analysis
    const startTime = Date.now();
    const analysisResult = await this.analysisExecutor.execute(projectId);

    if (analysisResult.isLeft()) {
      return EitherModule.left(analysisResult.value);
    }

    const jsonString = analysisResult.value;
    const duration = Date.now() - startTime;

    // Parse and create Analysis value object
    const analysisOutput = Analysis.fromPythonOutput(projectId, jsonString);
    if (analysisOutput.isLeft()) {
      return EitherModule.left(analysisOutput.value);
    }

    // Add duration to analysis
    const analysis = analysisOutput.value;
    const analysisWithDuration = Analysis.create(
      analysis.projectId,
      analysis.executedAt,
      duration,
      analysis.output
    );

    return analysisWithDuration;
  }
}
