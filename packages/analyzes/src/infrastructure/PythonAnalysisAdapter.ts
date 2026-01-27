import { Injectable, Logger } from "@nestjs/common";
import { spawn } from "child_process";
import { AnalysisExecutionError, AnalysisTimeoutError } from "../domain/errors/AnalysisError.js";
import type { ProjectId } from "../domain/ProjectId.js";
import type { AnalysisExecutor } from "../domain/ports/AnalysisExecutor.js";
import type { Either } from "./shared/Either.js";
import { Either as EitherModule } from "./shared/Either.js";

/**
 * PythonAnalysisAdapter
 * Infrastructure adapter implementing AnalysisExecutor port
 * Spawns Python child process to execute analysis
 */
@Injectable()
export class PythonAnalysisAdapter implements AnalysisExecutor {
  private readonly logger = new Logger(PythonAnalysisAdapter.name);

  constructor(
    private readonly scriptPath: string,
    private readonly timeout: number = 200000 // 200 seconds default (with 20s buffer for max 180s sleep)
  ) {}

  async execute(
    projectId: ProjectId
  ): Promise<Either<AnalysisExecutionError | AnalysisTimeoutError, string>> {
    return new Promise((resolve) => {
      let timeoutHandle: NodeJS.Timeout | null = null;
      let stdout = "";
      let stderr = "";
      let processKilled = false;

      try {
        this.logger.log(
          `[PythonAnalysisAdapter] Spawning Python process for project: ${projectId.value}, script: ${this.scriptPath}`
        );
        const process = spawn("python3", [this.scriptPath, projectId.value], {
          timeout: this.timeout,
        });

        this.logger.debug(
          `[PythonAnalysisAdapter] Python process spawned with PID: ${process.pid}`
        );

        // Set timeout timer
        timeoutHandle = setTimeout(() => {
          this.logger.warn(
            `[PythonAnalysisAdapter] Analysis timeout exceeded (${this.timeout}ms) for project: ${projectId.value}, killing process`
          );
          processKilled = true;
          process.kill();
          resolve(
            EitherModule.left(
              new AnalysisTimeoutError(`Analysis execution exceeded timeout of ${this.timeout}ms`)
            )
          );
        }, this.timeout);

        process.stdout.on("data", (data: Buffer) => {
          stdout += data.toString();
          this.logger.debug(`[PythonAnalysisAdapter] Received stdout chunk (${data.length} bytes)`);
        });

        process.stderr.on("data", (data: Buffer) => {
          stderr += data.toString();
          this.logger.warn(`[PythonAnalysisAdapter] Received stderr: ${data.toString()}`);
        });

        process.on("close", (code: number) => {
          if (timeoutHandle) {
            clearTimeout(timeoutHandle);
          }

          if (processKilled) {
            this.logger.debug(
              `[PythonAnalysisAdapter] Process already killed by timeout for project: ${projectId.value}`
            );
            return; // Already resolved by timeout
          }

          this.logger.log(
            `[PythonAnalysisAdapter] Python process exited with code ${code} for project: ${projectId.value}`
          );

          if (code !== 0) {
            this.logger.error(
              `[PythonAnalysisAdapter] Python process failed for project ${projectId.value}. Exit code: ${code}, stderr: ${stderr}`
            );
            resolve(
              EitherModule.left(
                new AnalysisExecutionError(
                  `Python process exited with code ${code}. Error: ${stderr || "Unknown error"}`
                )
              )
            );
          } else if (!stdout) {
            this.logger.error(
              `[PythonAnalysisAdapter] Python process produced no output for project: ${projectId.value}`
            );
            resolve(
              EitherModule.left(new AnalysisExecutionError("Python process produced no output"))
            );
          } else {
            this.logger.debug(
              `[PythonAnalysisAdapter] Python process succeeded, output length: ${stdout.length} for project: ${projectId.value}`
            );
            resolve(EitherModule.right(stdout.trim()));
          }
        });

        process.on("error", (error: Error) => {
          if (timeoutHandle) {
            clearTimeout(timeoutHandle);
          }

          this.logger.error(
            `[PythonAnalysisAdapter] Failed to spawn Python process for project ${projectId.value}: ${error.message}`
          );
          resolve(
            EitherModule.left(
              new AnalysisExecutionError(`Failed to spawn Python process: ${error.message}`)
            )
          );
        });
      } catch (error) {
        if (timeoutHandle) {
          clearTimeout(timeoutHandle);
        }

        this.logger.error(
          `[PythonAnalysisAdapter] Unexpected error for project ${projectId.value}: ${error instanceof Error ? error.message : "Unknown error"}`
        );
        resolve(
          EitherModule.left(
            new AnalysisExecutionError(
              `Unexpected error: ${error instanceof Error ? error.message : "Unknown error"}`
            )
          )
        );
      }
    });
  }
}
