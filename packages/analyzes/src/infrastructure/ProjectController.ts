import {
  BadRequestException,
  Body,
  Controller,
  GatewayTimeoutException,
  HttpCode,
  HttpStatus,
  Inject,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  Param,
  Post,
} from "@nestjs/common";
import { AnalyzeProjectUseCase } from "../application/AnalyzeProjectUseCase.js";
import type { CreateProjectCommand } from "../application/CreateProjectCommand.js";
import { CreateProjectUseCase } from "../application/CreateProjectUseCase.js";
import type { Project } from "../domain/Project.js";
import type { Either } from "./shared/Either.js";

/**
 * ProjectController
 * REST API endpoints for project management
 */
@Controller("project")
export class ProjectController {
  private readonly logger = new Logger(ProjectController.name);

  constructor(
    @Inject(CreateProjectUseCase) private readonly createProjectUseCase: CreateProjectUseCase,
    @Inject(AnalyzeProjectUseCase) private readonly analyzeProjectUseCase: AnalyzeProjectUseCase
  ) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() command: CreateProjectCommand): Promise<any> {
    this.logger.log(`Creating project: ${command.name}`);

    const result: Either<Error, Project> = await this.createProjectUseCase.execute(command);

    if (result.isLeft()) {
      const error = result.value;
      this.logger.error(`Project creation failed [${error.name}]: ${error.message}`);

      // Map domain errors to appropriate HTTP exceptions with detailed information
      if (
        error.name === "InvalidCoordinatesError" ||
        error.name === "InvalidProjectNameError" ||
        error.name === "InvalidProjectDescriptionError" ||
        error.name === "InvalidMetricsError" ||
        error.name === "InvalidProjectIdError"
      ) {
        throw new BadRequestException({
          statusCode: HttpStatus.BAD_REQUEST,
          message: error.message,
          error: error.name,
          timestamp: new Date().toISOString(),
        });
      }

      throw new InternalServerErrorException(error.message);
    }

    const project = result.value;
    this.logger.log(`Project created successfully: ${project.id.value}`);
    return {
      statusCode: HttpStatus.CREATED,
      data: project.toDTO(),
      message: "Project created successfully",
    };
  }

  @Post(":id/analysis")
  @HttpCode(HttpStatus.OK)
  async analyze(@Param("id") id: string): Promise<any> {
    this.logger.log(`Analyzing project: ${id}`);

    const result = await this.analyzeProjectUseCase.execute({ projectId: id });

    if (result.isLeft()) {
      const error = result.value;
      this.logger.error(`Analysis failed for project ${id} [${error.name}]: ${error.message}`);

      // Map domain errors to appropriate HTTP exceptions
      if (error.name === "ProjectNotFoundError") {
        throw new NotFoundException({
          statusCode: HttpStatus.NOT_FOUND,
          message: error.message,
          error: error.name,
          timestamp: new Date().toISOString(),
        });
      }

      if (error.name === "AnalysisTimeoutError") {
        throw new GatewayTimeoutException({
          statusCode: HttpStatus.GATEWAY_TIMEOUT,
          message: error.message,
          error: error.name,
          timestamp: new Date().toISOString(),
        });
      }

      if (error.name === "AnalysisExecutionError") {
        throw new InternalServerErrorException({
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: error.message,
          error: error.name,
          timestamp: new Date().toISOString(),
        });
      }

      if (error.name === "InvalidAnalysisOutputError") {
        throw new BadRequestException({
          statusCode: HttpStatus.BAD_GATEWAY,
          message: error.message,
          error: error.name,
          timestamp: new Date().toISOString(),
        });
      }

      throw new InternalServerErrorException(error.message);
    }

    const analysis = result.value;
    this.logger.log(
      `Analysis completed successfully for project ${id}, duration: ${analysis.duration}ms`
    );
    return {
      statusCode: HttpStatus.OK,
      data: analysis.toDTO(),
      message: "Analysis completed successfully",
    };
  }
}
