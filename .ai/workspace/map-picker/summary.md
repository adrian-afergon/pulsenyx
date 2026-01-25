# Map Picker - Summary

## Status
**Completed** - The `CreatePlaceForm` now features an interactive map picker instead of manual latitude/longitude inputs.

## Changes Implemented

### Frontend
1.  **LocationPicker**: Created a new component using `react-leaflet` that allows users to click on a map to select a location. It places a marker and returns the coordinates.
2.  **CreatePlaceForm**: Replaced the manual inputs with the `LocationPicker`.
    -   The selected coordinates are displayed as read-only text below the map.
    -   Form validation ensures a location is selected before submission.
3.  **Domain**: Utilized the existing `Coordinates` domain object to validate inputs from the map.

### Backend
-   No changes required.

## Verification
-   **Tests**: All 150 tests passed.
-   **Architecture**: Verified correct usage of `useMapEvents` and domain validation.
