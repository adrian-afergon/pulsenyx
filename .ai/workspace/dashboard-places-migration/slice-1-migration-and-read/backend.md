# Slice 1: Migration and Read - Backend Plan

## Summary
> Migrate Place data from MockPlaceAdapter to PostgreSQL with Prisma. Add
> visibility field (Public/Private) to Place domain model and database schema.
> Implement PrismaPlaceAdapter for read operations.

## Checklist
- [x] Add PlaceVisibility enum to Domain | Context: New business rule for
  visibility control | AC: enum exported with PUBLIC/PRIVATE values
- [x] Update Place entity with visibility field | Context: Domain model must
  reflect new visibility concept | AC: Place.create accepts visibility param
- [x] Extend Prisma schema with Place model | Context: Need persistent storage
  for places | AC: model includes id, name, description, status, lat, lng,
  visibility, ownerId (nullable), timestamps
- [x] Create Prisma migration | Context: Schema changes need migration | AC:
  migration generated and applied successfully
- [x] Create seed script with MockAdapter data | Context: Preserve existing
  places with Public visibility | AC: prisma/seed.ts populates 5 places
- [x] Implement PrismaPlaceAdapter for getAll | Context: Replace mock with real
  DB reads | AC: returns Either<Error, Place[]>, maps Prisma to domain
- [x] Implement PrismaPlaceAdapter for getById | Context: Complete read
  interface | AC: returns Either<Error, Place>, handles not found case
- [x] Update API route dependency injection | Context: Switch from Mock to
  Prisma adapter | AC: src/app/api/places/route.ts uses PrismaPlaceAdapter

## Plan
Domain → PlaceVisibility
  Create src/domain/PlaceVisibility.ts enum (PUBLIC, PRIVATE)

Domain → Place
  Add visibility: PlaceVisibility to IPlace interface
  Update Place constructor with visibility param
  Update Place.create factory method signature
  Update Place.test.ts to include visibility in tests

Infrastructure → Prisma Schema
  Add Place model: id String @id, name String, description String, status
  String, latitude Float, longitude Float, visibility enum, ownerId String?
  Add PlaceVisibility enum: PUBLIC, PRIVATE
  Add relation: owner User? @relation(fields: [ownerId], references: [id])
  Add User.places Place[] relation back-reference

Infrastructure → Migration
  Run npx prisma migrate dev --name add_place_model
  Verify migration applied to database

Infrastructure → Seed
  Create prisma/seed.ts reading MockPlaceAdapter data
  Transform to Prisma.PlaceCreateInput with visibility: PUBLIC
  Add seed script to package.json: "prisma": {"seed": "tsx prisma/seed.ts"}
  Run npx prisma db seed

Infrastructure → PrismaPlaceAdapter
  Create src/infrastructure/adapters/PrismaPlaceAdapter.ts
  Implement PlaceRepository interface
  getAll: query prisma.place.findMany(), map to Place.create with all fields
  getById: query prisma.place.findUnique(), return Left if null
  Handle Prisma errors returning Either.left(new Error(message))

Application → API Route
  Update src/app/api/places/route.ts
  Import PrismaPlaceAdapter, instantiate with PrismaClient
  Replace MockPlaceAdapter with PrismaPlaceAdapter
  Update response mapping to include visibility field

Infrastructure → Tests (Optional for Slice 1)
  Update MockPlaceAdapter.test if exists to include visibility
  Add integration test for PrismaPlaceAdapter with test DB (defer to slice 2)
