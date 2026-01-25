# Slice 2: Dashboard Creation - Backend Plan

## Summary
> Enable authenticated users to create new Places via Dashboard and list their
> own Places. Implement create/save operations in repository layer with proper
> session validation and input validation using Zod.

## Checklist
- [x] Extend PlaceRepository with save method | Context: Need create
  operation for Places | AC: save(place: Place) returns Either<Error, void>
- [x] Extend PlaceRepository with getUserPlaces | Context: Dashboard needs
  to list user's Places | AC: getUserPlaces(userId) returns
  Either<Error, Place[]>
- [x] Implement save in PrismaPlaceAdapter | Context: Persist new Places to
  DB | AC: creates DB record with ownerId, handles Prisma errors
- [x] Implement getUserPlaces in PrismaPlaceAdapter | Context: Query user's
  Places | AC: filters by ownerId, maps to domain entities
- [x] Create CreatePlaceUseCase in Application layer | Context: Orchestrate
  business logic for Place creation | AC: validates ownership, coordinates
  domain/infra
- [x] Create Zod validation schema for Place input | Context: Type-safe input
  validation | AC: validates name, description, lat/lng, visibility
- [x] Create createPlace Server Action | Context: Next.js Server Action for
  Dashboard | AC: validates session, uses Zod schema, calls UseCase
- [x] Create getUserPlaces Server Action | Context: Fetch user's Places for
  Dashboard | AC: validates session, returns user-owned Places only
- [x] Create CreatePlaceUseCase.test.ts | Context: Unit tests for use case | AC: tests successful creation, invalid coordinates, repository errors

## Plan
Domain → PlaceRepository Port
  Add save(place: Place): Promise<Either<Error, void>>
  Add getUserPlaces(userId: string): Promise<Either<Error, Place[]>>

Infrastructure → PrismaPlaceAdapter
  Implement save method
    Accept Place domain entity
    Map to Prisma.PlaceCreateInput with ownerId
    Wrap prisma.place.create in try-catch
    Return Either.right(undefined) on success
    Return Either.left(new Error) on Prisma errors
  Implement getUserPlaces method
    Call prisma.place.findMany({ where: { ownerId: userId } })
    Map results to Place.create domain entities
    Return Either.right(places) or Either.left on errors

Application → CreatePlaceUseCase
  Create src/application/use-cases/CreatePlaceUseCase.ts
  Constructor accepts PlaceRepository
  execute(input, userId): Promise<Either<Error, Place>>
    Validate coordinates using Coordinates domain object
    Generate unique ID (cuid or uuid)
    Create Place entity with Place.create
    Call repository.save(place)
    Return Either with created Place or error

Infrastructure → Zod Schema
  Create src/infrastructure/validation/place-schema.ts
  Define CreatePlaceInput schema
    name: z.string().min(1).max(100)
    description: z.string().min(1).max(500)
    latitude: z.number().min(-90).max(90)
    longitude: z.number().min(-180).max(180)
    visibility: z.enum(['PUBLIC', 'PRIVATE'])

Application → Server Actions
  Create src/app/actions/places.ts
  Implement createPlace(formData)
    Call auth() to get session, return error if null
    Parse formData with Zod schema, return error if invalid
    Instantiate CreatePlaceUseCase with PrismaPlaceAdapter
    Call useCase.execute with validated input and session.user.id
    Return Either result
  Implement getUserPlaces()
    Call auth() to get session, return error if null
    Instantiate PlaceRepository (PrismaPlaceAdapter)
    Call repository.getUserPlaces(session.user.id)
    Return Either result

Infrastructure → Tests
  Update PlaceService.test.ts if needed for new methods
  Create CreatePlaceUseCase.test.ts with mock repository
    Test successful Place creation
    Test invalid coordinates error
    Test repository save failure
