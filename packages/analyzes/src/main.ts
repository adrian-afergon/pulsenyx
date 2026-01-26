import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AnalyzesModule } from "./AnalyzesModule.js";

async function bootstrap() {
  const app = await NestFactory.create(AnalyzesModule);
  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Analyzes service running on port ${port}`);
}

bootstrap().catch((error) => {
  console.error("Failed to start application:", error);
  process.exit(1);
});
