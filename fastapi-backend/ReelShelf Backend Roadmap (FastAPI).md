# ReelShelf Backend Roadmap (FastAPI)

A guide for building the backend yourself. It tells you what to build, in what order, what to learn, and how to know each step is done. It contains no finished code on purpose. The frontend is complete and waiting; the contract it expects is in docs/API\_CONTRACT.md in the project, and the reference rules live in the frontend’s tests.

## 0. How to use this guide

- Work in order. Each milestone ends with something you can call from the app by switching `EXPO_PUBLIC_USE_MOCK=false`.
- Test as you go. The frontend tests (`recap.test.ts`, `repository.test.ts`, `progress.test.ts`) are a spec: port their cases to pytest and your logic is checked against the same expectations.
- Keep a DECISIONS.md. Write down each choice that is not obvious (ids, error format, token lifetimes).
- Package versions move. When a snippet from any tutorial fails, check the current docs of FastAPI, Pydantic, SQLAlchemy and Alembic before assuming you did something wrong.
- Estimates assume 8 to 12 hours a week: about 8 to 12 weeks for the full backend.

| # | Milestone | Unlocks in the app | Est. |
| --- | --- | --- | --- |
| B0 | Project setup | Nothing yet | 1 to 2 days |
| B1 | Database foundation | Nothing yet | 3 to 4 days |
| B2 | Auth | Sign in and register against your server | 1 week |
| B3 | Catalogue and TMDB | Search and detail screens | 1 to 1.5 weeks |
| B4 | Library | Library, status chips, ratings, notes | 4 to 5 days |
| B5 | Watch events | Mark episode, progress, history | 1 week |
| B6 | Recap | Stats tab | 3 to 4 days |
| B7 | Lists | Custom lists | 3 to 4 days |
| B8 | Friends | Friends tab, profiles | 1 week |
| B9 | Recommendations | Send, receive, respond | 4 to 5 days |
| B10 | Settings and privacy | Settings, privacy, delete account | 3 to 4 days |
| B11 | Hardening | Reliable under real use | 1 week |
| B12 | Integration | The whole app on your backend | 3 to 4 days |
| B13 | Deploy | A real URL for friends | 3 to 5 days |

## 1. Target architecture

Keep three layers and never skip one. It is what makes the code testable.

- **Routers** receive HTTP, validate with Pydantic models, call a service, return a model. No business rules.
- **Services** hold the rules (library upsert, status sync, recap). They take a database session and plain arguments, so you can test them without HTTP.
- **Models** (SQLAlchemy) and **schemas** (Pydantic) are separate. Schemas mirror the TypeScript types in `src/domain/types.ts`, including the joined shapes (LibraryItem, HistoryItem, RecItem).

Suggested layout:

```text
apps/api/
  pyproject.toml          dependencies, ruff, pytest config
  alembic.ini  alembic/   migrations
  app/
    main.py               create app, include routers, error handlers, CORS
    core/                 config (pydantic-settings), security, db session, errors
    models/               SQLAlchemy tables, one file per area
    schemas/              Pydantic request and response models
    routers/              auth, catalogue, library, events, lists, social, recs, stats, settings
    services/             library.py, events.py, recap.py, tmdb.py, social.py, recs.py
    seed.py               demo data that mirrors the frontend fixtures
  tests/                  conftest.py plus one test file per router and service
```

## 2. Stack decisions

| Area | Choice | Why |
| --- | --- | --- |
| Framework | FastAPI with async routes | Matches the plan; OpenAPI comes free |
| Validation | Pydantic v2 | Ships with FastAPI |
| ORM | SQLAlchemy 2 (typed, select style) | Standard, and a Postgres move is a config change |
| Migrations | Alembic | Never edit tables by hand |
| Database | SQLite in WAL mode now, Postgres later | Zero setup; avoid SQLite-only tricks |
| Passwords | argon2 (argon2-cffi or pwdlib) | Modern default |
| Tokens | Short-lived JWT plus rotating refresh token | The frontend already signs out on 401 |
| HTTP client | httpx | For TMDB, async |
| Tests | pytest, httpx test client | Fast feedback |
| Tooling | ruff for lint and format, uv or venv for environments | Less config |

## 3. Milestones

### B0. Project setup

- [ ] Create `apps/api` with a virtual environment and a `pyproject.toml`.
- [ ] A FastAPI app with a `GET /health` route; run it with uvicorn and open the automatic docs page.
- [ ] Settings loaded from environment variables (pydantic-settings): database URL, JWT secret, TMDB key. Add `.env.example`, never commit `.env`.
- [ ] ruff and pytest configured; one trivial test passes; add an API job to the existing CI workflow.
- [ ] CORS enabled for the web build origin (the app runs on web too).

**You learn:** path operations, dependency injection (`Depends`), settings management. **Done when:** `/health` works, the test passes in CI, and the docs page loads.

### B1. Database foundation

- [ ] A declarative base, an engine and a session dependency that opens and closes a session per request.
- [ ] SQLite pragmas on every new connection: WAL journal mode, `foreign_keys=ON` (SQLite ignores foreign keys by default), and a busy timeout.
- [ ] Naming convention for constraints so Alembic migrations stay stable.
- [ ] The first models: users and media. Initialise Alembic, generate the first migration, apply it, inspect the file it produced.
- [ ] Decide ids now: use string ids (UUID strings) for users, events, lists and recommendations; for media use your own string id plus a unique `tmdb_id`. The app treats ids as opaque strings.
- [ ] A test fixture that gives each test a fresh database.

**You learn:** the session lifecycle, migrations, constraints and indexes. **Done when:** `alembic upgrade head` builds the database from nothing and a test can insert and read a user.

### B2. Auth

- [ ] `POST /auth/register`, `POST /auth/login` returning `{ user, token }` as in the contract. Wrong credentials give 401 with detail `Invalid email or password`.
- [ ] Hash with argon2; never log passwords; normalise emails to lower case and make them unique.
- [ ] Access token (short, around 15 to 30 minutes) and a refresh token stored hashed in the database; `POST /auth/refresh` rotates it; `POST /auth/logout` revokes it.
- [ ] A `get_current_user` dependency that every protected route uses.
- [ ] `DELETE /me` that removes the user and everything they own (decide cascade rules now).
- [ ] Tests: register, duplicate email, bad password, expired token, protected route without a token.

**You learn:** OAuth2 bearer flow in FastAPI, JWT claims and expiry, password hashing. **Done when:** the app signs in against your server. Note: the app currently signs out on any 401, so add the refresh call on the frontend at the same time (a small change in `data/api/http.ts`).

### B3. Catalogue and TMDB

- [ ] Tables: media (type, title, year, runtime, genres, director, overview, poster path, tmdb\_id), seasons (season number, episode count).
- [ ] A TMDB service using httpx: search, movie details, series details with seasons. Read the TMDB terms first: attribution is required, and there are rate limits and caching rules.
- [ ] `GET /catalogue/search` (empty query returns popular titles that are not in the user’s library) and `GET /catalogue/{id}`.
- [ ] Cache on read: when a title is first requested, save it; refresh when it is older than a chosen time. Never call TMDB from every request.
- [ ] Posters: store the poster path. The app currently draws a typographic poster from `posterColor`; return a `posterUrl` too, and generate a stable fallback colour from the title. This needs a small contract change and a one-line change in the app’s PosterCard calls.
- [ ] Graceful failure: if TMDB is down, serve the cache and return a clear error for new searches.
- [ ] Tests with a fake TMDB client so tests never touch the network.

**You learn:** async httpx, caching strategies, mapping an external API to your own schema. **Done when:** Search and Media detail in the app show real titles.

### B4. Library

- [ ] Table library\_entries with a unique key on (user, media), plus status, rating (0.5 to 5 in half steps, validated), note, added\_at.
- [ ] `GET /library` returns entries with joined media (avoid one query per row).
- [ ] `PUT /library/{mediaId}` upserts. Rules from the contract: default status want; a rating on a movie with no status creates it as finished; a finished movie with no event records one.
- [ ] `DELETE /library/{mediaId}` removes the entry and that title’s events.
- [ ] Tests: port the library cases from `repository.test.ts`.

**You learn:** upsert patterns, joins and eager loading. **Done when:** the Library, status chips, rating and notes work against the server.

### B5. Watch events

- [ ] Table watch\_events: id, user, media, season, episode (both null for films), watched\_at in UTC, tz. Index on (user, media).
- [ ] `POST /events` adds a batch, skipping any (media, season, episode) that already exists, and returns only the events it created.
- [ ] A series status sync function used by add and remove: all episodes watched means finished, some means watching, never overwrite dropped; create the entry if missing.
- [ ] `DELETE /events`, `GET /events`, `GET /history` (events with joined media).
- [ ] Put the progress calculation in one place; the frontend version is `src/domain/progress.ts`.
- [ ] Tests: idempotency, finishing a series, un-marking an episode, deleting a title removes its events.

**You learn:** transactions, idempotent writes, deriving state from an append-only log. **Done when:** marking episodes in the app persists, progress bars survive a restart, and History is correct.

### B6. Recap

- [ ] Port `src/domain/recap.ts` to a service. The formulas are written out in section 5 of docs/API\_CONTRACT.md.
- [ ] Month grouping must use the event’s or the user’s time zone, not UTC. Use Python’s zoneinfo.
- [ ] Port the four tests in `recap.test.ts`, especially the boundary case: a watch at 2026-05-31 18:45 UTC is 1 June in Asia/Kolkata.
- [ ] Compute in Python from events first. Optimise with SQL only if it gets slow.

**You learn:** time zones, aggregation, test-driven porting. **Done when:** the Stats tab shows the same numbers as the mock for the same data (seed your database from the fixtures to check).

### B7. Lists

- [ ] Tables: lists (name, description, visibility, created\_at) and list\_items (list, position, media, note).
- [ ] `GET/POST /lists`, `PATCH /lists/{id}`, `DELETE /lists/{id}`.
- [ ] `PUT /lists/{id}/items` replaces the whole ordered list in one transaction. Return items joined with media, in order.
- [ ] Only the owner can change a list. Tests for ownership.

**Done when:** creating, reordering, noting and deleting lists works in the app.

### B8. Friends

- [ ] Tables: friend\_requests (from, to, status) and friendships. Store a friendship once as an ordered pair (lower id first) with a unique constraint, so duplicates are impossible.
- [ ] `GET /people?q=` returns each match with a relation: none, friend, pending\_out, pending\_in. Empty q returns an empty list.
- [ ] Send, list and respond to requests; accepting creates the friendship. Block duplicate and self requests.
- [ ] `GET /friends` and `GET /friends/{id}/activity` (only for friends, and only what their privacy settings allow).
- [ ] Tests for every relation state and for privacy leaks (a stranger must never see a friend’s data).

**You learn:** self-referential relationships and authorisation. **Done when:** two accounts can become friends in the app.

### B9. Recommendations

- [ ] Table recommendations: from, to, media, message, status (sent, seen, added, declined), reply, sent\_at.
- [ ] `POST /recommendations` creates one row per recipient; every recipient must be a friend; message length limited (the app uses 280).
- [ ] `GET /recommendations` returns sent and received, newest first, with joined media, from and to.
- [ ] `POST /recommendations/{id}/respond`: only the recipient can respond; `added` also adds the title to their library as want if missing; reply limited to 140 characters.
- [ ] Tests: non-friend rejected, wrong user cannot respond, accept adds to library.

**Done when:** send and respond work between two real accounts.

### B10. Settings and privacy

- [ ] A settings row per user (profile visibility, show ratings, show activity, time zone), created on registration.
- [ ] `GET/PATCH /settings`.
- [ ] Enforce the settings where data leaves your server: friend activity, shared lists, profile lookups.
- [ ] Verify that account deletion removes every table’s rows for the user.

**Done when:** a privacy toggle visibly changes what a second account can see.

### B11. Hardening

- [ ] One error format (`{ detail }`) for validation, auth and server errors; no stack traces in responses.
- [ ] Rate limiting on login, register and search.
- [ ] Indexes for the queries you actually run; look for N+1 queries in library, history and recommendations.
- [ ] Pagination for history and search results (add limit and offset; the app can adopt it later).
- [ ] Give every route a clean operation id and tag so a generated client has good names.
- [ ] Structured logging, request ids, and a seed script that loads demo data matching the frontend fixtures.
- [ ] Backup plan for the SQLite file; a restore test.

### B12. Integration

- [ ] Point the app at your server (`EXPO_PUBLIC_USE_MOCK=false`, `EXPO_PUBLIC_API_URL`). On a real phone, use your machine’s LAN address, not localhost.
- [ ] Walk the main flows: register, search, add, mark episodes, rate, recap, friends, recommend, respond.
- [ ] Fix mismatches on whichever side is wrong, and update docs/API\_CONTRACT.md when you change a shape.
- [ ] Optional: export `openapi.json` and generate a TypeScript client to replace the hand-written `data/api/repository.ts`.

### B13. Deploy

- [ ] A Dockerfile and a production start command; secrets from the host’s environment.
- [ ] Pick a host (Fly.io, Railway or a small VPS) and put HTTPS in front.
- [ ] Move to Postgres if you run more than one instance; the migrations should apply unchanged.
- [ ] Health checks, log access, and a daily backup.
- [ ] Point the production EAS profile at the real URL.

## 4. Data model checklist

Tables: users, refresh\_tokens, media, seasons, library\_entries, watch\_events, lists, list\_items, friend\_requests, friendships, recommendations, settings.

Key constraints to remember:

- library\_entries: unique (user, media).
- watch\_events: index (user, media); uniqueness for series episodes is enforced in the service, because films have null season and episode.
- list\_items: unique (list, media) and a position column.
- friendships: one row per pair, ordered, unique.
- recommendations: foreign keys to users and media; index on recipient.
- Everything user-owned cascades on user deletion.

## 5. Testing strategy

- A fresh database per test (in-memory or a temporary file with migrations applied).
- A helper that registers a user and returns auth headers; a second helper for a friend.
- Port these frontend tests first: library and event cases from `repository.test.ts`, the four recap cases, the three progress cases, history grouping.
- Test authorisation as carefully as features: for each endpoint, try it as another user and without a token.
- Never hit TMDB in tests; inject a fake client.
- A contract test: for each response model, compare its field names to the matching TypeScript type so the two sides cannot drift.

## 6. Common pitfalls

- **SQLite foreign keys are off by default.** Turn them on for every connection or cascades will silently not run.
- **Time zones:** store UTC, keep the event’s tz, and group by the local month. Naive datetimes cause the worst bugs here.
- **Blocking calls inside async routes** (a slow database call or a sync HTTP call) stall every request. Keep the style consistent, or run blocking work in a thread.
- **Returning ORM objects directly** leaks fields (password hashes). Always return a response schema.
- **Authorisation forgotten on one route.** Make the owner check a dependency, not something you remember.
- **Editing an applied migration.** Create a new one instead.
- **N+1 queries** when joining media onto entries; load related rows in one query.
- **Trusting the client’s ids.** Check that every referenced row exists and belongs to, or is visible to, the caller.

## 7. Definition of done for every milestone

- Tests written and passing, including at least one failure case and one authorisation case.
- A migration exists for any schema change, and it applies from scratch.
- Response shapes match `src/domain/types.ts` exactly; the contract doc is updated if they changed.
- Lint is clean, and the work is committed and tagged (for example `b5-done`).
- You tried the feature from the app, not only from the docs page.

## 8. What to learn, when

| Before | Learn |
| --- | --- |
| B0 | FastAPI tutorial through dependencies and settings |
| B1 | SQLAlchemy 2 ORM quickstart, Alembic tutorial |
| B2 | OAuth2 password flow with JWT in FastAPI, password hashing basics |
| B3 | httpx async client, basic cache invalidation |
| B5 | Database transactions, idempotency |
| B6 | Python zoneinfo and datetime handling |
| B8 | Many-to-many and self-referential relationships |
| B11 | Query plans (EXPLAIN), logging, rate limiting |
| B13 | Docker basics, environment-based configuration |

## 9. Where I can help

When you want a second pair of eyes: paste your models, a failing test or an error, and I will review it and point at the problem without rewriting it for you. Good times to ask: your ids and cascade decisions (B1), the refresh-token design (B2), the series status sync (B5), and the privacy checks (B8 and B10).
