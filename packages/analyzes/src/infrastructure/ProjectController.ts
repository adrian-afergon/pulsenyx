import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  InternalServerErrorException,
  Post,
} from "@nestjs/common";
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
  constructor(@Inject(CreateProjectUseCase) private readonly createProjectUseCase: CreateProjectUseCase) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() command: CreateProjectCommand): Promise<any> {
    const result: Either<Error, Project> = await this.createProjectUseCase.execute(command);

    if (result.isLeft()) {
      const error = result.value;

      // Map domain errors to appropriate HTTP exceptions with detailed information
      if (
        error.name === "InvalidCoordinatesError" ||
        error.name === "InvalidProjectNameError" ||
        error.name === "InvalidProjectDescriptionError" ||
        error.name === "InvalidMetricsError" ||
        error.name === "InvalidProjectIdError"
      ) {
        // Log specific validation error for debugging
        console.error(`Validation error [${error.name}]:`, error.message);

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
    return {
      statusCode: HttpStatus.CREATED,
      data: project.toDTO(),
      message: "Project created successfully",
    };
  }
}
