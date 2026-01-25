import styles from "./MetricsTable.module.css";

interface MetricsTableProps {
  metricsData?: string | null;
}

/**
 * MetricsTable Component
 * Parses CSV data and renders it as an HTML table
 * Handles null/empty data gracefully
 */
export function MetricsTable({ metricsData }: MetricsTableProps) {
  // Handle null or empty data
  if (!metricsData || metricsData.trim() === "") {
    return (
      <div className={styles.container}>
        <p className={styles.emptyMessage}>No metrics data available</p>
      </div>
    );
  }

  // Parse CSV: split by newline, then by comma
  const rows = metricsData
    .trim()
    .split("\n")
    .map((row) => row.split(",").map((cell) => cell.trim()));

  // Handle empty rows
  if (rows.length === 0) {
    return (
      <div className={styles.container}>
        <p className={styles.emptyMessage}>No metrics data available</p>
      </div>
    );
  }

  // First row is headers
  const headers = rows[0];
  const dataRows = rows.slice(1);

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead className={styles.thead}>
          <tr className={styles.headerRow}>
            {headers.map((header, index) => (
              <th key={index} className={styles.th}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={styles.tbody}>
          {dataRows.length === 0 ? (
            <tr>
              <td colSpan={headers.length} className={styles.emptyCell}>
                No data rows
              </td>
            </tr>
          ) : (
            dataRows.map((row, rowIndex) => (
              <tr key={rowIndex} className={styles.bodyRow}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className={styles.td}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
