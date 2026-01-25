import { faker } from "@faker-js/faker";

interface EcosystemRecord {
  month: string;
  population: number;
  noise: number;
  pollution: number;
  temperature: number;
}

/**
 * Generate fake ecosystem metrics for a year (12 months)
 * Returns CSV format with columns: month, population, noise, pollution, temperature
 */
export function generateEcosystemMetrics(): string {
  const records: EcosystemRecord[] = [];

  // Generate 12 months of data
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  for (const month of months) {
    records.push({
      month,
      population: faker.number.int({ min: 10000, max: 50000 }),
      noise: faker.number.float({ min: 30, max: 90, precision: 0.1 }),
      pollution: faker.number.float({ min: 20, max: 150, precision: 0.1 }),
      temperature: faker.number.float({ min: -20, max: 40, precision: 0.1 }),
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
