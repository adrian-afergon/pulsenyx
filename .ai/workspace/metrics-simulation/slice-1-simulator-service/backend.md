# Slice 1: Simulator Service - Backend Plan

## Summary
Create standalone Docker service that exposes POST /metrics endpoint
returning fake ecosystem CSV data after 10-second delay.

## Checklist
- [x] Use https://hub.docker.com/r/dotronglong/faker for faker | Context: @faker-js/faker for generating fake ecosystem data | AC: faker integrated in metricsGenerator.ts
- [x] Implement POST /metrics endpoint | Context: delay 10s then return CSV with ecosystem stats | AC: curl returns 200 after 10s
- [x] Generate CSV with monthly ecosystem data using faker | Context: columns month, population, noise, pollution, temperature | AC: valid CSV format
- [x] Update docker-compose.yml with metrics-simulator service | Context: expose port 4000, health check on /health | AC: service starts with docker-compose up
- [x] Add GET /health endpoint for readiness checks | Context: Docker health check requirement | AC: returns 200 OK immediately
- [x] Test service locally with curl POST | Context: verify end-to-end flow before integration | AC: receives CSV after 10s delay

## Plan
Infrastructure → Docker Service → volume with responses
Infrastructure → CSV Generator → use faker for monthly ecosystem metrics
Infrastructure → Orchestration → add service to docker-compose with health
