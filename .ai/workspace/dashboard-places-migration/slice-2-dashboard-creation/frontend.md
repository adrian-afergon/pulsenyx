# Slice 2: Dashboard Creation - Frontend Plan

## Summary
> Build protected Dashboard page where authenticated users can create new
> Places and view their existing Places list.

## Checklist
- [ ] Create Dashboard page with auth protection | Context: Protected route
      at `/dashboard` using NextAuth session | AC: Unauthenticated users
      redirect to login; authenticated users see page
- [ ] Build CreatePlaceForm component | Context: Form with Name, Description,
      Lat, Long, Visibility fields | AC: All fields validated; Status defaults
      to Active; form submission calls server action
- [ ] Implement createPlace server action | Context: Wrapper for backend API
      createPlace endpoint | AC: POST to `/api/places` with form data;
      returns success/error Result type; revalidates dashboard data
- [ ] Create PlaceList component for dashboard | Context: Display user's
      places using SWR | AC: Fetches from getUserPlaces endpoint; shows empty
      state if no places; reuses PlaceCard component
- [ ] Add Dashboard link to UserDropdown | Context: New menu item between
      user info and Sign Out | AC: Link to `/dashboard` visible only when
      authenticated; styled consistently with existing menu
- [ ] Wire SWR adapter for getUserPlaces | Context: Infrastructure layer for
      data fetching | AC: usePlaces() hook returns user's places with loading/
      error states; implements proper cache invalidation
- [ ] Create PlaceVisibility enum selector | Context: Radio/select input for
      Public/Private | AC: Defaults to Public; accessible labels; maps to
      backend visibility values
- [ ] Add success/error toast notifications | Context: Feedback after place
      creation | AC: Success shows place name; error shows user-friendly
      message; auto-dismiss after 3s

## Plan
Domain → PlaceVisibility → (already exists from slice-1)
Application → CreatePlaceUseCase → define interface for form submission
Infrastructure → CreatePlaceAdapter → POST /api/places with form data
Infrastructure → GetUserPlacesAdapter → GET /api/places/me via SWR
Infrastructure → SWR hooks → usePlaces(), useCreatePlace()
UI → Dashboard page → src/app/dashboard/page.tsx with auth check
UI → CreatePlaceForm → form with validation, visibility selector
UI → PlaceList → display grid using PlaceCard from existing UI
UI → UserDropdown → add Dashboard link before Sign Out button
UI → ToastNotification → (optional) simple toast for user feedback
