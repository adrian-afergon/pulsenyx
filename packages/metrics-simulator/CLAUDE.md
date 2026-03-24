# @pulsenyx/metrics-simulator

Express mock service that generates fake ecosystem metrics as CSV. Called by `web-app` when creating a new place to obtain its initial metrics.

## Endpoints

- `GET /health` — health check
- `POST /metrics` — returns CSV after an **intentional 10-second delay** (simulates slow data collection)

## Response Format

CSV with 12 rows (one per month):
```
month,population,noise,pollution,temperature
```

## Key Details

- The 10s delay is **intentional and hardcoded** in the `POST /metrics` handler
- `csv-stringify` is listed in dependencies but **is not used** — CSV is built manually
- No tests exist (`"test": "echo 'No tests yet'"`)

## Structure

Only 2 source files:
- `src/index.ts` — Express server + routes
- `src/metricsGenerator.ts` — CSV generation function using Faker.js

`tsconfig.json` extends the root `tsconfig.json` (the only package in the monorepo that does this).

## Commands

```bash
npm run dev     # tsx watch mode
npm run build   # tsc
```
