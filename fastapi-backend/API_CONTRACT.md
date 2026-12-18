# ReelShelf API contract (what the app calls)

The app talks to the backend only through `apps/mobile/src/data/api/repository.ts`.
Each method there maps to one endpoint below. Request and response shapes are the TypeScript types in
`apps/mobile/src/domain/types.ts` (JSON, camelCase). Build the FastAPI schemas to match, export `openapi.json`,
and the TypeScript client can be generated from it later.

Base URL: `EXPO_PUBLIC_API_URL`. Auth: `Authorization: Bearer <token>` on everything except login and register.
Errors: non-2xx with `{ "detail": "message" }` (FastAPI default). The app shows `detail` to the user, so keep it human.
A `401` signs the user out. TODO: add refresh tokens (short-lived access token plus refresh) before a public beta.
Timestamps are ISO 8601 UTC strings.

## Endpoints

| Method and path | Body or query | Returns | Notes |
|---|---|---|---|
| POST /auth/register | name, email, password | Session | Session = { user: User, token } |
| POST /auth/login | email, password | Session | Wrong credentials: 401 "Invalid email or password" |
| POST /auth/logout | | 204 | Revoke the refresh token |
| DELETE /me | | 204 | Deletes the account and all its data |
| GET /catalogue/search | q, type (movie or series), genre | Media[] | Empty q returns popular titles not already in the library |
| GET /catalogue/{mediaId} | | Media | Cache TMDB data in your own tables |
| GET /library | | LibraryItem[] | Entry plus joined `media` |
| PUT /library/{mediaId} | { status?, rating?, note? } | LibraryItem | Upsert, see rules below |
| DELETE /library/{mediaId} | | 204 | Also deletes that title's watch events |
| GET /events | | WatchEvent[] | All of the user's events |
| GET /history | | HistoryItem[] | Events with joined `media` |
| POST /events | { items: [{ mediaId, season?, episode? }] } | WatchEvent[] (created) | Idempotent, see rules below |
| DELETE /events | mediaId, season, episode | 204 | Then re-sync series status |
| GET /lists | | UserList[] | Items joined with `media`, in order |
| POST /lists | { name, description, visibility } | UserList | visibility: private or friends |
| PATCH /lists/{id} | { name?, description?, visibility? } | UserList | |
| PUT /lists/{id}/items | { items: [{ mediaId, note }] } | UserList | Replaces the whole ordered list |
| DELETE /lists/{id} | | 204 | |
| GET /friends | | Friend[] | |
| GET /people | q | PersonResult[] | Excludes the caller; empty q returns [] |
| GET /friend-requests | | FriendRequest[] | Pending, incoming and outgoing |
| POST /friend-requests | { userId } | 204 | |
| POST /friend-requests/{id}/respond | { accept } | 204 | Accept creates the friendship |
| GET /friends/{id}/activity | | ActivityItem[] | Respect the friend's privacy settings |
| GET /recommendations | | RecItem[] | Sent and received, newest first, joined media, from, to |
| POST /recommendations | { toIds, mediaId, message } | 204 | One row per recipient, must be friends |
| POST /recommendations/{id}/respond | { status, reply? } | 204 | status: added, seen, declined |
| GET /stats/recap | year | Recap | Computed on the server, see rules |
| GET /settings | | Settings | |
| PATCH /settings | partial Settings | Settings | |

## Rules the mock already implements (copy them)

1. **Library upsert.** Creates the entry if missing. New entry status defaults to `want`, except a rating on a
   movie with no status creates it as `finished`. A movie that is `finished` and has no watch event gets one event
   with `season` and `episode` null, at the current time.
2. **Events are the truth.** Progress, history and recap derive only from watch events. `POST /events` skips a
   (mediaId, season, episode) that already exists. After adding or removing, sync the series status: all episodes
   watched means `finished`, some means `watching`, never overwrite `dropped`. If a series has events but no entry, create it.
3. **Removing** a library entry deletes its events (the app asks first, and Undo after adding relies on this).
4. **Time.** Store UTC plus the user's IANA time zone on every event (`tz`). Month grouping and the recap use that
   time zone, not UTC.
5. **Recap** (`GET /stats/recap?year=`): `films` counts movie events in the year; `episodes` counts distinct
   (series, season, episode) in the year; `hours` is the rounded sum of runtimes (films plus first watch of each
   episode); `byMonth` has 12 counts of all events by local month; `seriesFinished` counts series whose every
   episode is watched and whose last event falls in the year; `genres` is the top 5 by number of distinct titles
   watched in the year, with `share`; `topRated` is the top 5 rated titles watched in the year. The reference
   implementation and its tests are `src/domain/recap.ts` and `src/domain/recap.test.ts`; port the test cases.
6. **Recommendations.** Responding `added` also adds the title to the recipient's library as `want` if missing.
   Statuses: sent (new), seen (already watched it), added, declined. A reply is optional text up to 140 chars.
7. **Friends.** A request pending in either direction shows as `pending_in` or `pending_out` in `/people`.

## Suggested tables

users, media (cached from TMDB: id, type, title, year, runtime, genres, director, overview, poster path, seasons json),
library_entries (user_id, media_id, status, rating, note, added_at), watch_events (id, user_id, media_id, season, episode,
watched_at, tz), lists, list_items (list_id, position, media_id, note), friendships, friend_requests,
recommendations, settings. Use SQLAlchemy 2, Alembic, SQLite in WAL mode first, Postgres later.

## Switching the app to the real API

Set `EXPO_PUBLIC_USE_MOCK=false` and `EXPO_PUBLIC_API_URL` in `apps/mobile/.env`. Nothing else changes.
Media ids in the mock look like `m_hollow_season`; real ids can be any string.
