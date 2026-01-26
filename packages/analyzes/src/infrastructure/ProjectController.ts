import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  Post,
} from "@nestjs/common";
import type { CreateProjectCommand } from "@/application/CreateProjectCommand";
import type { CreateProjectUseCase } from "@/application/CreateProjectUseCase";
import type { Project } from "@/domain/Project";
import type { Either } from "@/infrastructure/shared/Either";

/**
 * ProjectController
 * REST API endpoints for project management
 */
@Controller("project")
export class ProjectController {
  constructor(private readonly createProjectUseCase: CreateProjectUseCase) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() command: CreateProjectCommand): Promise<any> {
    const result: Either<Error, Project> = await this.createProjectUseCase.execute(command);

    if (result.isLeft()) {
      const error = result.value;

      // Map domain errors to appropriate HTTP exceptions
      if (
        error.name === "InvalidCoordinatesError" ||
        error.name === "InvalidProjectNameError" ||
        error.name === "InvalidProjectDescriptionError" ||
        error.name === "InvalidMetricsError" ||
        error.name === "InvalidProjectIdError"
      ) {
        throw new BadRequestException(error.message);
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
