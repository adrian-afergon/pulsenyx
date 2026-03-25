interface OpenMeteoResponse {
  daily: {
    time: string[];
    temperature_2m_mean: (number | null)[];
  };
}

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

function getDateRange(): { startDate: string; endDate: string; months: Date[] } {
  const today = new Date();
  // End: last day of the previous month (archive may not have current month data)
  const end = new Date(today.getFullYear(), today.getMonth(), 0);
  // Start: first day of the month 12 months before end
  const start = new Date(end.getFullYear(), end.getMonth() - 11, 1);

  const months: Date[] = [];
  for (let i = 0; i < 12; i++) {
    months.push(new Date(start.getFullYear(), start.getMonth() + i, 1));
  }

  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  return {
    startDate: fmt(start),
    endDate: fmt(end),
    months,
  };
}

export function getMonthNames(): string[] {
  const { months } = getDateRange();
  return months.map((d) => MONTH_NAMES[d.getMonth()]);
}

export async function fetchMonthlyTemperatures(
  latitude: number,
  longitude: number
): Promise<number[]> {
  const { startDate, endDate, months } = getDateRange();

  const url =
    `https://archive-api.open-meteo.com/v1/archive` +
    `?latitude=${latitude}&longitude=${longitude}` +
    `&start_date=${startDate}&end_date=${endDate}` +
    `&daily=temperature_2m_mean&timezone=auto`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error(
      `Network error connecting to Open Meteo: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  if (!response.ok) {
    throw new Error(`Open Meteo API returned status ${response.status}`);
  }

  let data: OpenMeteoResponse;
  try {
    data = (await response.json()) as OpenMeteoResponse;
  } catch {
    throw new Error("Invalid JSON response from Open Meteo API");
  }

  if (!data.daily?.time || !data.daily?.temperature_2m_mean) {
    throw new Error("Invalid response from Open Meteo API: missing daily data");
  }

  const { time, temperature_2m_mean } = data.daily;

  // Group daily temperatures by YYYY-MM
  const byMonth = new Map<string, number[]>();
  for (let i = 0; i < time.length; i++) {
    const yearMonth = time[i].slice(0, 7); // "YYYY-MM"
    const temp = temperature_2m_mean[i];
    if (temp !== null) {
      const arr = byMonth.get(yearMonth) ?? [];
      arr.push(temp);
      byMonth.set(yearMonth, arr);
    }
  }

  // Build the 12 monthly averages in chronological order
  return months.map((d) => {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const values = byMonth.get(key) ?? [];
    if (values.length === 0) return 0;
    const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
    return Math.round(avg * 10) / 10;
  });
}
