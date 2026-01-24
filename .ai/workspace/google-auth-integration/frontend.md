# Frontend Implementation Plan - Google Auth Integration

## Summary
Implement authentication UI components (Login, User Dropdown) and integrate them into the global Header, ensuring zero impact on SSR/static generation.

## Checklist
- [x] **Session Access**: Use `auth()` helper in Server Components (Layout/Header) to check login state.
- [x] **Login Component**: Create `src/components/auth/LoginButton.tsx` to trigger `signIn('google')`.
- [x] **User Dropdown**: Create `src/components/auth/UserDropdown.tsx` (Client Component) using raw Tailwind CSS for the menu (Avatar trigger, absolute positioned menu with Sign Out).
- [x] **Header Integration**: Update `src/components/Header.tsx` (or equivalent) to conditionally render `UserDropdown` vs `LoginButton`.
- [x] **Documentation**: Create `docs/google-auth.md` explaining Google Cloud Console setup (OAuth credentials) and local Docker startup.

## Technical Details
- **Styling**: Use standard Tailwind utility classes (e.g., `absolute`, `right-0`, `z-10`, `ring-1`) for the dropdown.
- **Interactivity**: Use React `useState` for dropdown visibility toggle.
- **Assets**: Use `session.user.image` for the avatar, fall back to initials if missing.

