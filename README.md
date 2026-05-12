# Jambox frontend

Modern Ionic Angular client for Jambox.

## Goal

Recreate all user-facing functionality from the legacy Jambox client on a current
Ionic + Angular stack. The Spring Boot BFF lives in the separate
`jambox-backend` repository.

## Feature Parity Scope

- Authentication and session persistence (login/sign up/stay-logged-in)
- Tab shell (home/discover/notifications/profile)
- Profile and settings management
- Song creation/search/comment flows
- Spotify and YouTube integrations
- Private and group chat flows
- User discovery and group member search
- Tags and tagged-post feeds
- Notifications and analytics hooks

## Migration Approach

1. Scaffold a current Ionic Angular app (Ionic 8 / Angular 17+ compatible).
2. Port pages/services/pipes from `Jambox` with modern routing and dependency updates.
3. Keep feature behavior unchanged first, then refactor internals safely.
4. Isolate API/service boundaries so Firebase-era code can be swapped for Spring Boot endpoints later.

## Backend Transition Notes

- Keep frontend service interfaces stable (`users`, `chat`, `follow`, `notifications`, `tags`, etc.).
- Introduce an API base URL environment variable for backend swapping.
- Add DTO mappers so existing view models survive backend migration.
- Replace direct Firebase coupling incrementally after Spring Boot endpoints exist.

## Current Backend Wiring

- Frontend auth now calls `POST /api/auth/login` and `POST /api/auth/signup`.
- Username checks call `GET /api/users/check-username`.
- Default API URL remains `http://localhost:8080/api` in `src/environments/environment.ts`.
- Start the Spring backend from `jambox-backend` before running this app.
