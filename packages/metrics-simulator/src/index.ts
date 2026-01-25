import express, { type Request, type Response } from "express";
import { generateEcosystemMetrics } from "./metricsGenerator.js";

const app = express();
const PORT = process.env.PORT || 4000;

// Health check endpoint - for Docker health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// Metrics endpoint - POST with 10-second delay
app.post("/metrics", async (_req: Request, res: Response) => {
  try {
    // Wait 10 seconds before generating and returning metrics
    await new Promise((resolve) => setTimeout(resolve, 10000));

    // Generate CSV data with ecosystem metrics
    const csvData = generateEcosystemMetrics();

    // Set response headers for CSV
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="ecosystem-metrics.csv"');

    // Send CSV response
    res.status(200).send(csvData);
  } catch (error) {
    console.error("Error generating metrics:", error);
    res.status(500).json({ error: "Failed to generate metrics" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Metrics Simulator running on port ${PORT}`);
});
