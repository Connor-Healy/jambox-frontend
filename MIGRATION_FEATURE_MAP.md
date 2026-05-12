# Jambox -> Jambox2.0 Feature Map

Legacy routes discovered in `Jambox/src/app/app-routing.module.ts`:

- `/` -> tabs shell (auth-guarded)
- `/profile`
- `/home`
- `/notifications`
- `/discover`
- `/create-song`
- `/login`
- `/signUp`
- `/settings`
- `/searchSongById/:songId`
- `/comments`
- `/search-modal`
- `/private-chats`
- `/private-chat`
- `/group-chats`
- `/user-search`
- `/initial-user-search`
- `/user-search-group`
- `/profile-modal`
- `/tags`
- `/tagged-posts`

Legacy tab children in `Jambox/src/app/tabs/tabs.router.module.ts`:

- `tabs/home`
- `tabs/discover`
- `tabs/notifications`
- `tabs/profile`

Core service domains to preserve:

- `firebaseAuth`
- `database`
- `users`
- `chat`
- `follow`
- `notifications`
- `new-releases`
- `spotify`
- `youtube`
- `tags`
- `analytics`

Porting order:

1. [x] App shell + routing + auth guard
2. [x] Tabs and navigation parity (home/discover/chats/search/notifications/profile)
3. [x] Auth pages (Google sign-in via Firebase Auth)
4. [x] Feed/discovery/profile pages (home feed + likes + create-post + profile + bio)
5. [x] Song + comments flow (post creation, comments per post, like/unlike, hasUserLiked)
6. [~] Chat and social graph (private chats list + chat detail + follow/unfollow service ported)
7. [ ] Tags and search (basic search by user/song; tags pages still pending)
8. [~] Integrations (Spotify/YouTube/notifications) – backend proxies live; UI wiring pending

Architecture decisions:

- The Spring Boot backend (`jambox-backend`) is now a Backend-for-Frontend (BFF). The browser **never holds a JWT** — it only carries an opaque, HttpOnly `JAMBOX_SID` session cookie.
- Google sign-in is performed via the BFF (`/api/auth/google/login` -> Google -> `/api/auth/google/callback`); the access/ID tokens stay on the server.
- Spotify OAuth is also routed through the BFF; access + refresh tokens live in the user's session, never in the browser.
- All `/api/**` calls use `withCredentials` (Angular HTTP interceptor) so the session cookie flows automatically. Cross-origin CORS is configured with `allowCredentials=true`.
- The home feed (posts list/create/like) is served by the BFF (`/api/posts`) instead of going to Firestore directly from the browser.
- AngularFire is no longer wired into the frontend — `main.ts` only registers the Ionic, router, and HttpClient providers. The Firebase Web SDK is not loaded, so no Firebase ID token is ever issued to the browser.
- All data access (users, follows, comments, notifications, chats, tags, posts, Spotify search) goes through the BFF using the session cookie.
- API base URL is environment-driven (`environment.apiBaseUrl`) and currently points to `http://localhost:8080/api`.

Migration notes (current state):

- AngularFire DI wired in `src/main.ts`: `provideFirebaseApp`, `provideAuth`, `provideFirestore`, `provideStorage`.
- `FirebaseAuthService` injects `Auth` (no double `initializeApp`).
- `UsersService` extended with `getUserByID`, `getUsersByQuery`, `upsertUserProfile`, `updateBio`, `updateDisplayName` (Firestore-backed).
- `NotificationsService` ported with `getRead`, `getUnread`, `markAsRead`, `deleteNotification`.
- `ProfilePage` ported with avatar, counters (posts/followers/following), bio editor, sign-out, settings nav.
- `SettingsPage` ported with profile readout, feedback form, logout, version footer.
- `NotificationsPage` ported with read/unread segments, mark-as-read, delete.
- `HomePage` ported with feed, like toggle, create-post FAB, search/logout actions.
- `CreatePostPage` accessible via FAB and `/tabs/create-post`.
- `app.routes.ts` cleaned up: only paths backed by real pages.

Server-side endpoints now living in `jambox-backend`:

BFF auth/session:

- `GET  /api/auth/google/login` (302 to Google OAuth).
- `GET  /api/auth/google/callback` (sets `JAMBOX_SID` HttpOnly cookie, redirects to `/auth/callback`).
- `GET  /api/auth/me` (returns `{ authenticated, uid, email, displayName, photoUrl }`).
- `POST /api/auth/logout`.
- `POST /api/auth/login` / `POST /api/auth/signup` (legacy Identity Toolkit email/password).

Posts (BFF):

- `GET    /api/posts?limit=`
- `POST   /api/posts`
- `DELETE /api/posts/{id}`
- `POST   /api/posts/{id}/like`
- `DELETE /api/posts/{id}/like`

Users + follow:

- `GET  /api/users/check-username` / `POST /api/users`.
- `GET    /api/users/me`, `PATCH /api/users/me`.
- `GET    /api/users?q=&limit=` (search), `GET /api/users/{id}`.
- `POST   /api/users/{id}/follow`, `DELETE /api/users/{id}/follow`, `GET /api/users/{id}/follow-status`.

Comments + tags:

- `GET    /api/comments?postId=`, `POST /api/comments`, `DELETE /api/comments/{id}`.
- `GET    /api/tags/{tag}/posts`.

Notifications + push:

- `GET    /api/notifications?read=&limit=`, `POST /api/notifications/{id}/read`, `DELETE /api/notifications/{id}`.
- `POST   /api/notifications/tokens`, `POST /api/notifications/send/{token,user}` (FCM via Admin SDK).

Chats:

- `GET    /api/chats/private`, `POST /api/chats/private`, `DELETE /api/chats/private/{id}`.
- `GET    /api/chats/group`, `POST /api/chats/group`.
- `GET    /api/chats/{id}/messages`, `POST /api/chats/{id}/messages`, `DELETE /api/chats/messages/{id}`.

Other services:

- `GET  /api/spotify/login`, `GET /api/spotify/callback`, `GET /api/spotify/status`, `DELETE /api/spotify`, `GET /api/spotify/search`.
- `GET  /api/youtube/search` (hides API key).
- `POST /api/feedback`.

Frontend pieces consuming the BFF:

- `core/http/credentials.interceptor.ts` (sends `withCredentials` for backend calls).
- `services/session/session.service.ts` (`refresh`, `startGoogleLogin`, `logout`).
- `services/firebase-auth/firebase-auth.service.ts` (compat shim over `SessionService`).
- `pages/auth-callback/auth-callback.page.ts`.
- `services/posts/posts.service.ts` (list / list-by-user / list-liked / create / like).
- `services/database/database.service.ts` (comments + post conveniences via BFF).
- `services/users/users.service.ts` (profile, search, bio/displayName updates via BFF).
- `services/follow/follow.service.ts` (follow/unfollow/status via BFF).
- `services/notifications/notifications.service.ts` (feed + mark-read + delete).
- `services/chat/chat.service.ts` (private/group rooms, messages).
- `services/spotify/spotify.service.ts` (login redirect + status/search via session).

Other pending work:

- Group chat list/detail pages.
- `Tags` / `tagged-posts` UI pages (BFF endpoint exists; UI not built).
- Profile picture upload — Firebase Storage upload is no longer plumbed; needs a backend image-upload endpoint or signed URL.
- Wire FCM device token registration to `POST /api/notifications/tokens` once a push plugin is chosen.
