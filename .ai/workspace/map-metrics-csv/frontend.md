# Map Metrics CSV - Frontend Plan

## Summary
> Transform CSV metrics string to JSON object in HttpAnalyzesService before
> sending to ProjectController API endpoint.

## Checklist
- [x] Implement private parsing method | Context: Keep logic encapsulated in adapter
  | AC: Private method transforms "header+rows" CSV to Record<string, number|string>
- [x] Handle header row | Context: First row contains column names
  | AC: Parser skips/validates header, uses remaining rows for data
- [x] Implement key-value mapping | Context: First column=key, second=value
  | AC: Each data row becomes one entry in Record
- [x] Auto-convert numeric values | Context: API expects typed values
  | AC: Numeric strings become numbers, others remain strings
- [x] Integrate parser in createProject | Context: Transform before fetch
  | AC: metricsData transformed to object using private method, assigned to metrics field
- [x] Update test suite | Context: Verify transformation behavior
  | AC: Tests verify correct payload is sent to fetch with transformed data

## Plan

Infrastructure → Adapter → private parseMetricsCsv
  Add private method `parseMetricsCsv(csvData: string): Record<string, number | string>` to `HttpAnalyzesService`
  Logic:
  - Split by newlines, filter empty lines
  - Return empty object if rows < 2 (only header or empty)
  - Skip first row (header)
  - Iterate remaining rows:
    - Split by comma (assumes simple CSV)
    - Key = column[0].trim()
    - Value = column[1].trim()
    - If Value is numeric string -> convert to Number
  - Return constructed Record

Infrastructure → Adapter → updateCreateProject
  Call parser: `const metricsObject = this.parseMetricsCsv(metricsData)`
  Replace `metrics: metricsData` with `metrics: metricsObject` in `requestBody`
  Maintain existing error handling

Infrastructure → Tests → httpAnalyzesServiceTests
  Update existing tests or add new case for `createProject`
  Spy on `fetch`
  Call `createProject` with sample CSV string
  Verify `fetch` was called with body containing parsed JSON object in `metrics` field
  Test edge cases: empty CSV, header only, mixed numeric/string values
