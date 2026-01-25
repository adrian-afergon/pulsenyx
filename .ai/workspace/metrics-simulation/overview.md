# Metrics Simulation Service - Overview

## Summary
Add a new Docker service (`metrics-simulator`) that generates fake ecosystem metrics (population, noise, pollution) in CSV format with a 10-second delay. Implement a port/adapter in the main application to request these metrics for a specific place.

## Slices (in implementation order)
| # | Slice | User Value | Status | Dependencies |
|---|-------|------------|--------|--------------|
| 1 | slice-1-simulator-service | A standalone service exists that returns fake CSV data on request. | done | - |
| 2 | slice-2-api-integration | Main API can trigger metric requests and receive the CSV data. | pending | slice-1 |

## Architecture Notes
- **Simulator Service**: Node.js/Express app using `@faker-js/faker` and `csv-stringify` (or manual CSV construction).
- **Communication**: HTTP POST from Main App → Simulator Service.
- **Latency**: Simulator MUST wait 10 seconds before responding.
- **Domain**: New `MetricRepository` port and `PlaceMetrics` domain object/type.
- **Infrastructure**: New `HttpMetricsAdapter` to talk to the simulator.
