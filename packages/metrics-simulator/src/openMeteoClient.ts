const MONTH_NAMES = [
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

interface OpenMeteoResponse {
  daily: {
    time: string[];
    temperature_2m_mean: (number | null)[];
  };
}

export interface MonthlyTemperature {
  month: string;
  temperature: number;
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export async function fetchMonthlyTemperatures(
  latitude: number,
  longitude: number
): Promise<MonthlyTemperature[]> {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const startDate = new Date(yesterday);
  startDate.setMonth(startDate.getMonth() - 3);
  startDate.setDate(1);

  const url = new URL("https://archive-api.open-meteo.com/v1/archive");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("start_date", formatDate(startDate));
  url.searchParams.set("end_date", formatDate(yesterday));
  url.searchParams.set("daily", "temperature_2m_mean");
  url.searchParams.set("timezone", "auto");

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Open Meteo API error: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as OpenMeteoResponse;

  if (!data.daily?.time || !data.daily?.temperature_2m_mean) {
    throw new Error("Unexpected response shape from Open Meteo API");
  }

  // Group daily temperatures by year-month key
  const grouped = new Map<string, number[]>();

  for (let i = 0; i < data.daily.time.length; i++) {
    const dateStr = data.daily.time[i]; // "YYYY-MM-DD"
    const temp = data.daily.temperature_2m_mean[i];

    if (temp === null) continue;

    const yearMonth = dateStr.substring(0, 7); // "YYYY-MM"
    const existing = grouped.get(yearMonth) ?? [];
    existing.push(temp);
    grouped.set(yearMonth, existing);
  }

  // Sort keys chronologically and compute monthly averages
  const sortedKeys = Array.from(grouped.keys()).sort();

  return sortedKeys.map((key) => {
    const temps = grouped.get(key)!;
    const average = temps.reduce((sum, t) => sum + t, 0) / temps.length;
    const monthIndex = parseInt(key.split("-")[1], 10) - 1;

    return {
      month: MONTH_NAMES[monthIndex],
      temperature: Math.round(average * 10) / 10,
    };
  });
}
