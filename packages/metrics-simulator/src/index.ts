import express, { type Request, type Response } from "express";
import { generateEcosystemMetrics } from "./metricsGenerator.js";
import { fetchMonthlyTemperatures } from "./openMeteoClient.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

// Health check endpoint - for Docker health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// Metrics endpoint - POST with latitude and longitude in the request body
app.post("/metrics", async (req: Request, res: Response) => {
  const { latitude, longitude } = req.body ?? {};

  if (typeof latitude !== "number" || latitude < -90 || latitude > 90) {
    res.status(400).json({ error: "Invalid or missing latitude (must be a number between -90 and 90)" });
    return;
  }

  if (typeof longitude !== "number" || longitude < -180 || longitude > 180) {
    res.status(400).json({ error: "Invalid or missing longitude (must be a number between -180 and 180)" });
    return;
  }

  try {
    const monthlyTemperatures = await fetchMonthlyTemperatures(latitude, longitude);

    // Generate CSV data with ecosystem metrics
    const csvData = generateEcosystemMetrics(monthlyTemperatures);

    // Set response headers for CSV
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="ecosystem-metrics.csv"');

    // Send CSV response
    res.status(200).send(csvData);
  } catch (error) {
    console.error("Error fetching metrics from Open Meteo:", error);
    res.status(502).json({ error: "Failed to fetch weather data from upstream service" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Metrics Simulator running on port ${PORT}`);
});
