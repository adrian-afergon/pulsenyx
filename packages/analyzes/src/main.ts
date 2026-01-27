import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AnalyzesModule } from "./AnalyzesModule.js";

async function bootstrap() {
  const app = await NestFactory.create(AnalyzesModule);
  const port = process.env.PORT || 3001;
  await app.listen(port);
  const logger = new Logger("NestApplication");
  logger.log(`NestApplication successfully started on port ${port}`);
}

bootstrap().catch((error) => {
  console.error("Failed to start application:", error);
  process.exit(1);
});
