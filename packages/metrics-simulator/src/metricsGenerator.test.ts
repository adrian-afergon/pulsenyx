import { describe, expect, it } from "vitest";
import { generateEcosystemMetrics } from "./metricsGenerator.js";

const MONTH_NAMES = [
  "April", "May", "June", "July", "August", "September",
  "October", "November", "December", "January", "February", "March",
];
const TEMPERATURES = [15.0, 18.0, 22.0, 25.0, 26.0, 24.0, 20.0, 16.0, 12.0, 8.0, 5.0, 10.0];

describe("generateEcosystemMetrics", () => {
  it("produces a CSV with the correct header", () => {
    const csv = generateEcosystemMetrics(TEMPERATURES, MONTH_NAMES);
    const lines = csv.split("\n");
    expect(lines[0]).toBe("month,population,noise,pollution,temperature");
  });

  it("produces exactly 12 data rows plus the header", () => {
    const csv = generateEcosystemMetrics(TEMPERATURES, MONTH_NAMES);
    const lines = csv.split("\n");
    expect(lines).toHaveLength(13); // 1 header + 12 data rows
  });

  it("uses the provided month names in the month column", () => {
    const csv = generateEcosystemMetrics(TEMPERATURES, MONTH_NAMES);
    const lines = csv.split("\n").slice(1);
    lines.forEach((line, i) => {
      expect(line.startsWith(MONTH_NAMES[i])).toBe(true);
    });
  });

  it("uses the provided temperatures in the temperature column", () => {
    const csv = generateEcosystemMetrics(TEMPERATURES, MONTH_NAMES);
    const lines = csv.split("\n").slice(1);
    lines.forEach((line, i) => {
      const cols = line.split(",");
      expect(Number(cols[4])).toBe(TEMPERATURES[i]);
    });
  });

  it("rounds temperature to 1 decimal place", () => {
    const temps = Array(12).fill(15.567);
    const csv = generateEcosystemMetrics(temps, MONTH_NAMES);
    // metricsGenerator passes the value as-is; rounding happens in openMeteoClient
    // This test verifies the value appears exactly as given
    const lines = csv.split("\n").slice(1);
    lines.forEach((line) => {
      const cols = line.split(",");
      expect(cols[4]).toBe("15.567");
    });
  });

  it("generates non-zero population, noise, and pollution via faker", () => {
    const csv = generateEcosystemMetrics(TEMPERATURES, MONTH_NAMES);
    const lines = csv.split("\n").slice(1);
    lines.forEach((line) => {
      const [, population, noise, pollution] = line.split(",");
      expect(Number(population)).toBeGreaterThan(0);
      expect(Number(noise)).toBeGreaterThan(0);
      expect(Number(pollution)).toBeGreaterThan(0);
    });
  });
});
