import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchMonthlyTemperatures, getMonthNames } from "./openMeteoClient.js";

function buildOpenMeteoResponse(overrides?: Partial<{ daily: { time: string[]; temperature_2m_mean: (number | null)[] } }>) {
  const today = new Date();
  const end = new Date(today.getFullYear(), today.getMonth(), 0);
  const start = new Date(end.getFullYear(), end.getMonth() - 11, 1);

  const time: string[] = [];
  const temperature_2m_mean: number[] = [];

  const cur = new Date(start);
  while (cur <= end) {
    const yyyy = cur.getFullYear();
    const mm = String(cur.getMonth() + 1).padStart(2, "0");
    const dd = String(cur.getDate()).padStart(2, "0");
    time.push(`${yyyy}-${mm}-${dd}`);
    temperature_2m_mean.push(20.0); // flat 20°C for easy testing
    cur.setDate(cur.getDate() + 1);
  }

  return {
    daily: {
      time,
      temperature_2m_mean,
      ...overrides?.daily,
    },
  };
}

describe("fetchMonthlyTemperatures", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns 12 monthly averages for a valid response", async () => {
    const mockData = buildOpenMeteoResponse();
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => mockData,
    } as Response);

    const result = await fetchMonthlyTemperatures(40.7128, -74.006);

    expect(result).toHaveLength(12);
    result.forEach((temp) => expect(temp).toBe(20.0));
  });

  it("excludes null values when computing monthly averages", async () => {
    const base = buildOpenMeteoResponse();
    // Set first day of every month to null — should still average the rest
    const withNulls = base.daily.temperature_2m_mean.map((v, i) =>
      base.daily.time[i].endsWith("-01") ? null : v
    ) as (number | null)[];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ daily: { time: base.daily.time, temperature_2m_mean: withNulls } }),
    } as Response);

    const result = await fetchMonthlyTemperatures(40.7128, -74.006);

    expect(result).toHaveLength(12);
    result.forEach((temp) => expect(temp).toBe(20.0));
  });

  it("returns 0 for a month where all values are null", async () => {
    const base = buildOpenMeteoResponse();
    // Set the first month's values to null
    const firstMonthKey = base.daily.time[0].slice(0, 7);
    const withNulls = base.daily.temperature_2m_mean.map((v, i) =>
      base.daily.time[i].slice(0, 7) === firstMonthKey ? null : v
    ) as (number | null)[];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ daily: { time: base.daily.time, temperature_2m_mean: withNulls } }),
    } as Response);

    const result = await fetchMonthlyTemperatures(40.7128, -74.006);

    expect(result[0]).toBe(0);
  });

  it("throws an error when Open Meteo returns non-200 status", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 500,
    } as Response);

    await expect(fetchMonthlyTemperatures(40.7128, -74.006)).rejects.toThrow(
      "Open Meteo API returned status 500"
    );
  });

  it("throws on network error", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(fetchMonthlyTemperatures(40.7128, -74.006)).rejects.toThrow(
      "Network error connecting to Open Meteo"
    );
  });

  it("throws on malformed response missing daily field", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ latitude: 40.7, longitude: -74.0 }),
    } as Response);

    await expect(fetchMonthlyTemperatures(40.7128, -74.006)).rejects.toThrow(
      "Invalid response from Open Meteo API"
    );
  });

  it("includes latitude and longitude in the request URL", async () => {
    const mockData = buildOpenMeteoResponse();
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => mockData,
    } as Response);

    await fetchMonthlyTemperatures(28.46, -16.25);

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as string;
    expect(calledUrl).toContain("latitude=28.46");
    expect(calledUrl).toContain("longitude=-16.25");
  });
});

describe("getMonthNames", () => {
  it("returns exactly 12 month names", () => {
    const names = getMonthNames();
    expect(names).toHaveLength(12);
  });

  it("returns valid month names", () => {
    const valid = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    const names = getMonthNames();
    names.forEach((name) => expect(valid).toContain(name));
  });
});
