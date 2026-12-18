# ReelShelf on Expo: Architecture, Stack and Milestones

ReelShelf is a personal film and TV journal with private recommendations. This plan ships it as an Expo SDK 58 app (React Native 0.88) on mock data first, then a FastAPI backend, and keeps a later Flutter port cheap. E0 and E1 are done and pass typecheck, lint, 3 unit tests and a web export; nothing has been run on a device yet.

## 1. Principles

1. **Ship the core loop first:** search, add, library, detail, mark episode watched, rate. Social features come after the loop feels good.
2. **Mock first, behind an interface.** Screens never touch fake data directly; they call repositories. The backend later replaces the repository, not the screens.
3. **One contract.** The FastAPI OpenAPI schema is the source of truth. A TypeScript client is generated from it today; a Dart client can be generated from it for Flutter later.
4. **Portable assets.** Keep design tokens, fixture data and recap test vectors as plain JSON files, not buried in TypeScript. A Flutter app can read the same files.
5. **Watch events are the truth.** History, progress and the yearly recap are all derived from an append-only list of watch events.
6. **Development builds from day one.** Expo Go is quick for the first hour, but you will want native modules, so use a development build early.

## 2. Tech stack

| Area | Choice | Why |
| --- | --- | --- |
| Framework | Expo SDK 58, React Native 0.88, TypeScript (strict) | Current release; one codebase for iOS, Android and web |
| Navigation | Expo Router (file-based, typed routes) | Deep links and web URLs for free; custom tab bar to match the design |
| Styling | StyleSheet plus a typed tokens module and a few primitives (Text, Pressable, Surface) | No build config risk; tokens map one-to-one to the design system |
| Fonts | expo-font with Newsreader and DM Sans (from the @expo-google-fonts packages) | Matches the design canvas; bundled, so it works offline |
| Lists and images | @shopify/flash-list, expo-image | Smooth poster grids; caching and placeholders built in |
| Server state | TanStack Query | Loading, error, retry, cache and optimistic updates are built in |
| Client state | Zustand (with persist for the mock phase) | Tiny; holds UI state and the local mock library |
| Gestures and sheets | react-native-gesture-handler, Reanimated, @gorhom/bottom-sheet | Add-title sheet, rating sheet, long-press actions |
| Secure storage | expo-secure-store | Refresh tokens |
| Notifications | expo-notifications (later) | 'Dev recommended you something' |
| API client | openapi-typescript with openapi-fetch (or orval for generated query hooks) | Types generated from FastAPI's schema |
| Backend | FastAPI, SQLAlchemy 2, Alembic, SQLite in WAL mode, Postgres when you outgrow it | As planned earlier |
| Catalogue data | TMDB through your own proxy and cache | Titles, posters, seasons, episodes; check TMDB's terms and attribution rules |
| Auth | argon2 password hashing, short-lived JWT plus refresh token | Standard and simple |
| Build and release | EAS Build, EAS Update, TestFlight and Play internal testing | OTA fixes and easy beta distribution |
| Quality | ESLint, Prettier, Jest with React Native Testing Library, Maestro for end-to-end flows | Fast feedback |

**Notes**

- Expo and React Native move quickly. After installing anything, run `npx expo install --check` and `npx expo-doctor` to catch version mismatches.
- Expo Router has NativeTabs for OS-native tab bars. The ReelShelf design uses a custom text-only bar, so start with a custom tab bar and consider NativeTabs later.
- Use `npx expo install <package>` rather than npm install for anything Expo-related, so versions match the SDK.
- Reanimated and gesture handler are close to required for good sheets and gestures; plan for a development build rather than Expo Go.

**Installed in the scaffold:** Expo SDK 58.1, React Native 0.88.1, React 19.3, TypeScript 6 (strict), Expo Router, TanStack Query 5, Zustand 5, FlashList, expo-image, Reanimated, gesture-handler, bottom-sheet, react-native-svg, Jest 30 with jest-expo, ESLint 9, Prettier 3. `react-dom` and `react-native-web` are pinned through `npx expo install`, which fixed an npm peer-dependency conflict.

## 3. Architecture

```text
+----------------------------------------------------------+
|  apps/mobile  (Expo, React Native, web via the same code) |
|                                                           |
|  app/ (routes)  ->  features/*  ->  ui/ (primitives)      |
|        |                |                                 |
|        |         TanStack Query hooks                     |
|        |                |                                 |
|        |         repositories (interfaces)                |
|        |            /            \                        |
|        |     MockRepository     ApiRepository             |
|        |     (Zustand+JSON)     (generated client)        |
+--------+------------------------------+------------------+
                                         | HTTPS + JWT
+----------------------------------------v------------------+
|  apps/api  (FastAPI)                                      |
|  routers: auth, media, library, events, lists,            |
|           friends, recommendations, stats                 |
|  services -> SQLAlchemy -> SQLite (WAL) / Postgres        |
|  TMDB client + cache tables                               |
+-----------------------------------------------------------+

  packages/contract:  openapi.json, fixtures/*.json, tokens.json, recap test vectors
  (consumed by Expo today, by Flutter later)
```

**Key rules**

- Features own their screens, hooks and components. Shared UI lives in `ui/`. Nothing in `ui/` imports from `features/`.
- A repository returns plain typed objects. Query hooks wrap repositories. Screens only use hooks.
- Derived data (progress, history, recap) is computed by pure functions from watch events, in one `domain/` folder with unit tests. The backend implements the same rules and passes the same test vectors.
- Optimistic updates: marking an episode watched changes the cache immediately, then syncs; failure rolls back with a toast.

## 4. Repository layout

```text
reelshelf/
  README.md  .nvmrc  .gitignore
  .github/workflows/ci.yml          typecheck, lint, test on every push and pull request   [done]
  apps/
    mobile/                         Expo app
      app.json  eas.json  tsconfig.json  eslint.config.js  .prettierrc  .env.example   [done]
      assets/                       icon, splash, favicon
      maestro/                      end-to-end flows                                    E11
      src/
        app/                        Expo Router routes: thin, compose features and ui
          _layout.tsx               fonts, providers, splash                            [done]
          index.tsx                 temporary landing screen                            [done]
          gallery.tsx               component gallery                                   [done]
          (auth)/login.tsx  register.tsx                                                E3
          (tabs)/_layout.tsx  index.tsx  library.tsx  stats.tsx  friends.tsx  profile.tsx   E3 to E10
          media/[id].tsx  media/[id]/progress.tsx                                       E5
          search.tsx  list/[id].tsx  recs.tsx  history.tsx  settings.tsx               E7 to E10
        ui/                         design system, no feature imports
          tokens.ts  AppText  Button  Chip  PosterCard  ProgressBar  Rating  NoteCard  EmptyState   [done]
          Toast  Skeleton  Sheet  Avatar  SegmentedControl  TabBar  ErrorState          E1b
        features/                   one folder per area: components and hooks, no route files
          library  detail  home  search  lists  recs  friends  recap  history  settings  auth
        domain/                     pure TypeScript, no React, fully unit tested
          types.ts  progress.ts  progress.test.ts                                       [done]
          history.ts  recap.ts  stats.ts  (each with a test)                            E2
        data/
          repositories/             interfaces: library, media, events, social, auth     E2
          mock/                     fixtures [done]; mock store and MockRepository        E2
          hooks/                    TanStack Query hooks and query keys                   E2
          api/                      generated client and ApiRepository                    E14
          queryClient.ts                                                                [done]
        config/env.ts               EXPO_PUBLIC_USE_MOCK, EXPO_PUBLIC_API_URL            [done]
        lib/                        small helpers: dates and time zones, formatting, a11y
    api/                            FastAPI project                                     E12
      app/  routers/  services/  models/  schemas/  core/
      alembic/  tests/
  packages/contract/                openapi.json, fixtures, recap test vectors           E14
```

Today the repository holds only `apps/mobile`. Add npm workspaces and `packages/contract` when the backend starts (E12); no monorepo build tool is needed.

## 5. Data model on the client (mirrors the backend)

- Media: id, type (movie or series), title, year, runtime, genres, overview, posterColor or posterUrl, seasons and episode counts.
- LibraryEntry: mediaId, status (want, watching, finished, dropped), rating (0.5 to 5), note, addedAt.
- WatchEvent: id, mediaId, season, episode (null for movies), watchedAt (UTC) and the user's timezone.
- UserList and ListItem: order, visibility, optional note per item.
- Friend, FriendRequest.
- Recommendation: from, to, mediaId, message, status (sent, seen, added, declined), optional reply.
- PrivacySettings.

**Progress for a series** = the set of WatchEvents for that media, not a stored counter. Monthly recap buckets use the user's timezone, not UTC.

## 6. Milestones

Estimates assume 10 to 15 hours a week. Each milestone ends with a build you can show. E1b can run alongside E2 and E3 but must finish before E4.

| # | Milestone | Outcome | Status | Est. |
| --- | --- | --- | --- | --- |
| E0 | Foundations | Project, tooling, CI, EAS profiles | Done | 2 to 3 days |
| E1 | Design primitives | Tokens, fonts, 8 components, gallery | Done | 4 to 5 days |
| E1b | Design catch-up | Search, add sheet, list and state designs; Toast, Skeleton, Sheet, Avatar, SegmentedControl, TabBar | Next | 4 to 5 days |
| E2 | Data layer | Repositories, hooks, persisted mock store, history, recap, stats | Next | 1 to 1.5 weeks |
| E3 | Navigation shell | Mock auth, five tabs, route stubs | Planned | 3 days |
| E4 | Library | Grid, filters, sort, empty state | Planned | 5 days |
| E5 | Detail and series progress | Status, rating, notes, episodes | Planned | 5 to 6 days |
| E6 | Home | Now watching, one-tap progress, previews | Planned | 4 days |
| E7 | Search and add | Poster search, add sheet, undo | Planned | 4 days |
| E8 | Custom lists | Create, reorder, share-ready lists | Planned | 4 days |
| E9 | Friends and recommendations | Friends, send, receive, respond | Planned | 1 week |
| E10 | History and recap | History list, yearly recap | Planned | 4 to 5 days |
| E11 | Polish and internal build | States, accessibility, performance, e2e flows, EAS build | Planned | 1 week |
| E12 | Backend core | Auth, TMDB cache, library, events | Planned | 2 weeks |
| E13 | Backend social | Friends, recommendations, lists, stats | Planned | 1.5 weeks |
| E14 | Integration | Generated client, repositories swapped | Planned | 1 week |
| E15 | Beta | TestFlight, Play testing, notifications | Planned | 1 week |
| E16 | Flutter port | Optional, reuses contract and fixtures | Optional | Open |

**Likely total:** a usable mock-data app after E11 in about 8 to 10 weeks; a real-backend beta after E15 in about 14 to 18 weeks.

**Every milestone is done when:** typecheck, lint and tests pass; domain code has unit tests; each screen has loading, empty, error and success states; icon-only controls have accessibility labels; the gallery shows any new component; the work is committed and tagged (for example `e4-done`).

### E0. Foundations (done)

- Expo SDK 58 app with Expo Router, typed routes and strict TypeScript (`noUncheckedIndexedAccess`).
- ESLint, Prettier, Jest, GitHub Actions CI, EAS profiles, env flags.
- Fonts load in the root layout, with the splash screen held until they are ready.

**Still open:** run it on a real phone and confirm `/gallery`. **You learn:** what each config file does, how files become routes, `npx expo install` versus `npm install`.

### E1. Design primitives (done)

- `tokens.ts`, `AppText`, `Button`, `Chip`, `PosterCard`, `ProgressBar`, `Rating`, `NoteCard`, `EmptyState`, and the `/gallery` route.

**Carried to E1b:** lighten the `line` colour (about 1.5:1 against the background; the guideline for component boundaries is 3:1) and check `burgundyLit` with a contrast checker. **You learn:** `StyleSheet` and flexbox in React Native, `Pressable`, accessibility props, composition.

### E1b. Design catch-up

- [ ] Design on the canvas: Search screen, add-to-library sheet, rating sheet, custom list screen, Toast with undo, loading, empty and error states, the text tab bar.
- [ ] Build `Toast` (provider and hook), `Skeleton`, `Sheet` (wrapper over bottom-sheet), `Avatar`, `SegmentedControl`, `TabBar`, `ErrorState`.
- [ ] Add every new component to the gallery in its default, pressed, disabled and loading states.
- [ ] Fix the `line` contrast and re-check all text colours.

**You learn:** bottom-sheet basics, Reanimated basics, React context. **Done when:** the gallery matches the canvas and the Search and list screens are designed.

### E2. Data layer

- [ ] E2a: define repository interfaces in `data/repositories` for library, media, events, social and auth.
- [ ] E2b: build a persisted Zustand store seeded from `data/mock`, and a `MockRepository` with a 300 ms delay; pick the implementation from `env.useMock` in one file.
- [ ] E2c: write TanStack Query hooks (`useLibrary`, `useMedia`, `useMarkEpisode`, `useSetRating`, `useSetStatus`, `useRecommendations`) with query keys in one file; make `useMarkEpisode` optimistic.
- [ ] E2d: write `history()`, `recap(year, events, entries, tz)` and `stats` as pure functions with tests, including the 31 May 18:45 UTC event that falls on 1 June in Asia/Kolkata.
- [ ] E2e: add about 30 extra catalogue titles to the fixtures for Search.

**You learn:** TypeScript generics and interfaces, query keys and invalidation, optimistic updates, Zustand persist, `Intl` time zones. **Done when:** a debug screen lists the library, a button adds a watch event and the progress value changes, and the tests pass.

### E3. Navigation shell

- [ ] Mock login and registration that store a session (token in `expo-secure-store`), and a redirect gate for the tabs.
- [ ] `(tabs)` layout with the custom `TabBar`: Home, Library, Stats, Friends, Profile.
- [ ] Route stubs for detail, progress, search, list, recommendations, history and settings; a global add button that opens Search.

**You learn:** layouts and route groups, `useLocalSearchParams`, `Redirect`, typed hrefs. **Done when:** you can sign in, switch tabs, open a detail route and go back, including on web.

### E4. Library

- [ ] Titles and Lists switch, status chips, genre filter in a sheet, sort menu.
- [ ] FlashList grid with 3 columns on phones and more on wide screens; grid and list toggle.
- [ ] Empty state with a clear-filters action; loading skeletons.
- [ ] Generate a 300-title fixture to test scrolling.

**You learn:** FlashList, `useMemo`, derived state. **Done when:** filters, sort and the toggle work together and 300 titles scroll smoothly.

### E5. Detail and series progress

- [ ] Detail layout from the canvas: poster header, metadata, status chips, rating, note, overview, recommend button (stub).
- [ ] Progress screen: season picker, episode rows with one-tap toggle, long-press to mark everything up to here.
- [ ] Rating sheet after marking a title finished.

**You learn:** `TextInput` and the keyboard, long-press gestures, `SectionList`. **Done when:** rating and marking episodes take one or two taps and Home reflects the change.

### E6. Home

- [ ] Now Watching card with one-tap next episode and an optimistic progress update.
- [ ] Watchlist preview, recently finished, incoming recommendation note.

**Done when:** Home matches the canvas and updating progress feels instant.

### E7. Search and add

- [ ] Debounced search over the catalogue fixtures, poster-led rows, filters, recent searches.
- [ ] Add sheet (Want, Watching, Watched) and an undo toast; show the current status instead of the add button for titles already in the library.
- [ ] No-results, loading and error states.

**You learn:** debounce with a custom hook, sheets and toasts together. **Done when:** a title is added in two taps and removed by undo.

### E8. Custom lists

- [ ] Types `UserList` and `ListItem` (order, visibility, optional note); repository and hooks.
- [ ] Lists tab in Library, create and rename, list screen with a note per item.
- [ ] Reorder with move buttons first; drag handles later.
- [ ] Add to list from Detail.

**You learn:** ordered data and immutable updates. **Done when:** you can build a list, reorder it and see it after a reload.

### E9. Friends and recommendations

- [ ] Friends tab: search, requests, friend profile with recent shared activity.
- [ ] Received and Sent lists with `NoteCard`.
- [ ] Send flow: avatar row, personal message, gentle prompt, success state.
- [ ] Respond: add to watchlist, already seen, not for me, each with an optional reply.

**Done when:** you can send and answer a recommendation and Home and Library update.

### E10. History and recap

- [ ] History list grouped by month from watch events.
- [ ] Recap screen with large serif numbers, a perforated divider, monthly bars drawn with `react-native-svg`, genre shares, top rated.
- [ ] Year selector and empty-year state.

**You learn:** SVG drawing and date grouping. **Done when:** the numbers match the unit-test vectors.

### E11. Polish and first internal build

- [ ] States audit: every screen has loading, empty, error and success.
- [ ] Accessibility: a screen-reader pass of the main flows, large text, contrast, reduced motion, web focus rings.
- [ ] Performance check on a mid-range Android phone.
- [ ] Maestro flows for add title, mark episode, rate and send a recommendation.
- [ ] EAS preview build on your phone; use it for a week and list the annoyances.

### E12 and E13. Backend

- [ ] FastAPI project, SQLAlchemy 2 models, Alembic migrations, SQLite in WAL mode.
- [ ] Auth and token refresh; TMDB proxy and cache; library, append-only watch events, progress and history.
- [ ] Then lists, friendships, recommendations, privacy checks and stats endpoints.
- [ ] Run the shared recap test vectors against the backend; export `openapi.json` on every change.

**Done when:** every repository method the app uses has a tested endpoint.

### E14. Integration

- [ ] Generate the TypeScript client; write `ApiRepository` for the same interfaces; switch with `EXPO_PUBLIC_USE_MOCK`.
- [ ] Map API errors to the existing error states; handle token refresh and sign-out.

**Done when:** the app runs fully against the real API with no screen changes.

### E15. Beta

- [ ] Production EAS profiles, icon and splash, privacy policy, TMDB attribution in Settings.
- [ ] TestFlight and Play internal testing with friends; push notifications for recommendations and requests; error reporting.

### E16. Optional Flutter port

The OpenAPI schema generates the Dart client, the tokens become the Flutter theme, the fixtures drive fake repositories, and the recap vectors prove the Dart logic. The Flutter guide doc covers the UI steps.

## 7. Risks and decisions

| Risk | Mitigation |
| --- | --- |
| Package version mismatches after upgrades | Use expo install, run expo-doctor, pin versions, upgrade one SDK at a time |
| Poster grids lag on cheaper Android phones | FlashList, fixed aspect ratios, expo-image with sized thumbnails, test on a real device early |
| Recap is wrong near month boundaries | Store UTC plus timezone; test vectors for boundaries |
| TMDB terms or rate limits | Cache aggressively on your server; read the terms before launch |
| Scope creep | Defer Settings depth, friend profiles, activity feeds and custom list sharing until after the beta |
| Web quality | Treat web as a secondary target until the mobile beta is out |

## 8. Next steps

1. Run the scaffold on your phone and open the gallery.
2. Change a token, add a chip option, and break `seriesProgress` to see the test fail.
3. Pick a lighter `line` colour and check contrast.
4. Start E2 (data layer), writing the repository interfaces and hooks yourself from a short briefing; design the Search and list screens in parallel (E1b).

## 9. Decisions log

| Decision | Choice | Why | Revisit when |
| --- | --- | --- | --- |
| Framework | Expo SDK 58, TypeScript strict | Current release, one codebase, fast iteration | A native module Expo cannot support |
| Routing | Expo Router | Files become routes; deep links and web URLs free | Never expected |
| Tab bar | Custom, text only | Matches the design; avoids the system look | NativeTabs fits better later |
| Styling | `StyleSheet` plus `tokens.ts` | Fewest concepts; colours and spacing live in one file | You want light mode or themes |
| Server data | TanStack Query | Loading, error, cache and optimistic updates built in | Never expected |
| Local state | Zustand, persisted for mock data | Tiny and simple | State becomes relational |
| Mock data | Behind repository interfaces | Backend swap changes no screens | Never expected |
| Truth for progress | Append-only watch events | History, progress and recap cannot disagree | Never expected |
| Time | UTC plus the user's time zone | Monthly recap is correct near boundaries | Never expected |
| Fonts | `@expo-google-fonts` packages, bundled | Works offline, no network fetch | You add more weights |
| Posters | Typographic placeholders, real images via `uri` | No copyright issues, intentional look | TMDB images arrive in E12 |
| Repo layout | One app now, workspaces at E12 | No tooling overhead yet | Backend starts |
| Tests | Jest for domain, Maestro for flows | Logic is cheap to test; flows catch regressions | Component tests when needed |
| Web | Secondary target | Mobile first | Public profiles or lists |

## 10. UI decisions

- **Colour has roles.** `ivory` is primary text (about 16:1 on the background), `muted` secondary text, `copper` ratings and progress, `burgundyLit` links and focus rings, `burgundy` button fills only because it is about 1.9:1 as text. Posters are the only saturated elements.
- **Type has two voices.** Newsreader serif for content (titles, recap numbers, notes), DM Sans for controls and metadata; italic serif only for human voice. Tabular numerals on stats.
- **Shape is restrained.** Posters 3 px radius, cards 4 px, sheets 20 px; no shadows, gradients or glass; depth comes from surface steps (`bg`, `surface`, `raised`); spacing on a 4 px scale.
- **One motif.** The ticket-stub notch on recommendation notes, plus the perforated divider in the recap. It is built from circles in the page colour, so it only works on `bg`.
- **Interaction.** Touch targets at least 44 pt; rating is one tap with half steps and a haptic tick; one filled burgundy button per screen; press feedback is opacity; empty states share one shape (serif line, one sentence, at most one action).
- **Known weak spots.** Chip borders and empty stars use `line` at about 1.5:1; `burgundyLit` sits near 4.5:1; Search, custom lists, sheets, toast and the tab bar are designed or built only on paper so far.

## 11. Working agreement

- You write the implementation; each milestone starts with a short briefing (what, why, what to learn), a spec, and typed stubs or failing tests, and ends with a review of your code.
- Only the E0 and E1 scaffold was handed over whole; everything after is written by you.
- One milestone at a time, committed and tagged, with the gallery and checklist kept current.
