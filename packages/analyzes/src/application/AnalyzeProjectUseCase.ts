import { Inject, Injectable, Logger } from "@nestjs/common";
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
  private readonly logger = new Logger(AnalyzeProjectUseCase.name);

  constructor(
    @Inject('ProjectRepository') private readonly projectRepository: ProjectRepository,
    @Inject('AnalysisExecutor') private readonly analysisExecutor: AnalysisExecutor
  ) { }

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
    this.logger.log(`[AnalyzeProjectUseCase] Starting analysis for project: ${command.projectId}`);

    // Create and validate ProjectId
    const projectIdResult = ProjectId.create(command.projectId);
    if (projectIdResult.isLeft()) {
      this.logger.error(`[AnalyzeProjectUseCase] Invalid project ID: ${command.projectId}`);
      return EitherModule.left(new ProjectNotFoundError("Invalid project ID"));
    }
    const projectId = projectIdResult.value;
    this.logger.debug(`[AnalyzeProjectUseCase] ProjectId validated: ${projectId.value}`);

    // Check if project exists
    const projectResult = await this.projectRepository.findById(projectId);
    if (projectResult.isLeft()) {
      this.logger.warn(`[AnalyzeProjectUseCase] Project not found: ${projectId.value}`);
      return EitherModule.left(
        new ProjectNotFoundError(`Project with ID ${projectId.value} not found`)
      );
    }
    this.logger.debug(`[AnalyzeProjectUseCase] Project found in repository: ${projectId.value}`);

    // Execute analysis
    const startTime = Date.now();
    this.logger.log(
      `[AnalyzeProjectUseCase] Starting Python analysis executor for project: ${projectId.value}`
    );
    const analysisResult = await this.analysisExecutor.execute(projectId);

    if (analysisResult.isLeft()) {
      const error = analysisResult.value;
      this.logger.error(
        `[AnalyzeProjectUseCase] Analysis execution failed for project ${projectId.value}: ${error.message}`
      );
      return EitherModule.left(analysisResult.value);
    }

    const jsonString = analysisResult.value;
    const duration = Date.now() - startTime;
    this.logger.debug(
      `[AnalyzeProjectUseCase] Python analysis completed in ${duration}ms, output length: ${jsonString.length}`
    );

    // Parse and create Analysis value object
    this.logger.debug(
      `[AnalyzeProjectUseCase] Parsing Python output for project: ${projectId.value}`
    );
    const analysisOutput = Analysis.fromPythonOutput(projectId, jsonString);
    if (analysisOutput.isLeft()) {
      const error = analysisOutput.value;
      this.logger.error(
        `[AnalyzeProjectUseCase] Failed to parse analysis output for project ${projectId.value}: ${error.message}. Raw output: ${jsonString}`
      );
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

    this.logger.log(
      `[AnalyzeProjectUseCase] Analysis completed successfully for project: ${projectId.value}, duration: ${duration}ms`
    );
    return analysisWithDuration;
  }
}
