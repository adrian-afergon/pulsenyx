import express, { type Request, type Response } from "express";
import { fetchMonthlyTemperatures, getMonthNames } from "./openMeteoClient.js";
import { generateEcosystemMetrics } from "./metricsGenerator.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

// Health check endpoint - for Docker health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// Metrics endpoint - POST with 10-second delay
app.post("/metrics", async (req: Request, res: Response) => {
  const { placeId, latitude, longitude } = req.body ?? {};

  if (typeof latitude !== "number" || typeof longitude !== "number") {
    res.status(400).json({ error: "latitude and longitude are required and must be numbers" });
    return;
  }

  if (latitude < -90 || latitude > 90) {
    res.status(400).json({ error: "latitude must be between -90 and 90" });
    return;
  }

  if (longitude < -180 || longitude > 180) {
    res.status(400).json({ error: "longitude must be between -180 and 180" });
    return;
  }

  try {
    // Wait 10 seconds before generating and returning metrics
    await new Promise((resolve) => setTimeout(resolve, 10000));

    const [temperatures, monthNames] = await Promise.all([
      fetchMonthlyTemperatures(latitude, longitude),
      Promise.resolve(getMonthNames()),
    ]);

    const csvData = generateEcosystemMetrics(temperatures, monthNames);

    // Set response headers for CSV
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="ecosystem-metrics.csv"');

    // Send CSV response
    res.status(200).send(csvData);
  } catch (error) {
    console.error("Error fetching temperature data from Open Meteo:", error);
    res.status(502).json({
      error: "Failed to fetch temperature data from Open Meteo",
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Metrics Simulator running on port ${PORT}`);
});
