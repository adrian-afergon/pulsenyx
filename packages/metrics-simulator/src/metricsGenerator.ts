import { faker } from "@faker-js/faker";

interface EcosystemRecord {
  month: string;
  population: number;
  noise: number;
  pollution: number;
  temperature: number;
}

/**
 * Generate ecosystem metrics for a year (12 months).
 * Temperature values are real (from Open Meteo); the rest are simulated.
 * Returns CSV format with columns: month, population, noise, pollution, temperature
 */
export function generateEcosystemMetrics(
  monthlyTemperatures: number[],
  monthNames: string[]
): string {
  const records: EcosystemRecord[] = [];

  for (let i = 0; i < 12; i++) {
    records.push({
      month: monthNames[i],
      population: faker.number.int({ min: 10000, max: 50000 }),
      noise: faker.number.float({ min: 30, max: 90, precision: 0.1 }),
      pollution: faker.number.float({ min: 20, max: 150, precision: 0.1 }),
      temperature: monthlyTemperatures[i],
    });
  }

  // Convert to CSV format
  const csvLines: string[] = [];

  // Add header
  csvLines.push("month,population,noise,pollution,temperature");

  // Add data rows
  for (const record of records) {
    csvLines.push(
      `${record.month},${record.population},${record.noise},${record.pollution},${record.temperature}`
    );
  }

  return csvLines.join("\n");
}
