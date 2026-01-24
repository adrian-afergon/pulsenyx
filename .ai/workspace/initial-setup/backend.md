# Pulsenyx Initial Setup - Backend Plan

## Summary
> Establish Hexagonal Architecture foundation with read-only Places feature
> using mock data for Tenerife locations (Teide, Puerto Colón, etc.).

## Checklist
- [x] Define Place entity with status enum | Context: Core domain model | AC: Type-safe entity with id, name, description, status, coordinates
- [x] Define PlaceRepository port interface | Context: Domain boundary | AC: Interface with getAll() and getById() returning Either monad
- [x] Implement MockPlaceRepository adapter | Context: Infrastructure layer | AC: Returns 5+ realistic Tenerife locations with varied statuses
- [x] Implement PlaceService application service | Context: Use case orchestration | AC: Service delegates to repository, maintains layer separation
- [x] Create directory structure | Context: Hexagonal Architecture compliance | AC: src/domain, src/application, src/infrastructure folders exist
- [x] Configure Biome linting/formatting | Context: Code quality enforcement | AC: biome.json with TypeScript rules, format/lint scripts in package.json
- [x] Add Either monad utility | Context: Functional error handling | AC: Either type with Left/Right constructors and helper methods
- [x] Create API route for Places | Context: Infrastructure adapter | AC: GET /api/places returns Either-wrapped results via PlaceService

## Plan
Domain → Place entity → define with PlaceStatus enum (active/inactive/warning)
Domain → Coordinates value object → define lat/lng with validation
Domain → PlaceRepository port → define interface returning Either<Error, Place[]>
Application → PlaceService → orchestrate getAll/getById use cases
Infrastructure → MockPlaceRepository → implement port with Tenerife data
Infrastructure → Either utility → implement Left/Right with isLeft/isRight
Infrastructure → API route → implement GET handler at app/api/places/route.ts
Infrastructure → Biome config → setup biome.json with strict TS rules
