# Readora

<p align="center">
  <img src="docs/branding/logo-mark.png" width="120" alt="Readora app icon">
</p>

[![Mobile CI](https://github.com/Sandali-82/Readora/actions/workflows/mobile-ci.yml/badge.svg)](https://github.com/Sandali-82/Readora/actions/workflows/mobile-ci.yml)

# Readora

Readora is a book discovery app built with React Native (CLI) and TypeScript. Users sign in, search books from the Open Library API, open book details and save favourites.

> Status: completed for IN3210 Assignment 2.

**Assignment topic:** Books & Reading, with the Smart search twist (debounced search, filter chips and an empty state).

## Features

- Typed navigation: auth stack, bottom tabs (Home, Favourites) and a Home stack (Home, Search, Details)
- Validation rules for login and registration (Zod) with unit tests
- Secure token storage in the Android Keystore / iOS Keychain
- Redux Toolkit store with the auth, favourites and books API state
- Auth API service and thunks: login, register, logout and session restore
- Login with DummyJSON and simulated registration, with the logo, soft background circles and a focus state on the fields (DummyJSON does not save new users, so after registering the user goes back to the login screen)
- Open Library API (RTK Query) with typed mappers and tests
- Home screen with a banner, popular books, tinted category cards, pull to refresh, and loading, error and empty states
- Book details screen (loads by id, with loading and error states)
- Favourites: toggle on cards and details, a Favourites tab, saved across restarts
- Smart search: debounced input, filter chips, loading, error and empty states
- Component tests with React Native Testing Library (login, home, search, book card, form components)
- Splash screen drawn with SVG (gradient, sparkles, book and leaves), shown for at least 1.5 seconds while the session is checked
- Theme tokens (colors, spacing, radius, typography) in one place
- CI: lint, type check and tests on every push and pull request

## Screenshots

| Login | Home | Details |
| --- | --- | --- |
| <img src="docs/screenshots/login.png" width="220" alt="Login screen"> | <img src="docs/screenshots/home.png" width="220" alt="Home screen"> | <img src="docs/screenshots/details.png" width="220" alt="Book details screen"> |

| Favourites | Search (twist) | Search: nothing found |
| --- | --- | --- |
| <img src="docs/screenshots/favourites.png" width="220" alt="Favourites tab"> | <img src="docs/screenshots/search.png" width="220" alt="Search with filter chips"> | <img src="docs/screenshots/search-empty.png" width="220" alt="Search empty state"> |

| Login: validation errors |
| --- |
| <img src="docs/screenshots/login-errors.png" width="220" alt="Login validation errors"> |

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React Native (CLI), TypeScript |
| Navigation | React Navigation (native stack and bottom tabs) |
| State | Redux Toolkit (createAsyncThunk and RTK Query) |
| Forms and validation | react-hook-form with Zod |
| Secure storage | react-native-keychain |
| Local storage | MMKV (favourites) |
| Icons | Feather (@react-native-vector-icons/feather) |
| Graphics | react-native-svg (splash artwork) |
| Testing | Jest, React Native Testing Library |
| Quality | ESLint, Prettier, GitHub Actions |
| APIs | DummyJSON (auth), Open Library (books) |

## Download

A release APK for Android is available on the [Releases page](https://github.com/Sandali-82/readora/releases/latest). The APK is signed with the debug key, so Android may ask you to allow installation from unknown sources.

## Getting started

### Prerequisites

- Node.js 22
- The React Native Android environment from the [official guide](https://reactnative.dev/docs/set-up-your-environment)
- Android Studio with the Android SDK and NDK 27.1.12297006 (install it from the SDK Manager)
- An Android emulator, or a phone with USB debugging enabled

### Run the app

```sh
npm install
npm start
```

In a second terminal, with the emulator running or the phone connected:

```sh
adb reverse tcp:8081 tcp:8081
npm run android
```

The first Android build takes several minutes because Gradle downloads its dependencies.

Log in with the DummyJSON demo user `emilys` / `emilyspass`. Registration is simulated, so a new account cannot be used to log in.

### Troubleshooting

- `INSTALL_FAILED_USER_RESTRICTED` on a physical phone: turn on "Install via USB" (and "USB debugging (Security settings)" on some brands) in Developer options, then run `npm run android` again and accept the install prompt on the phone.
- "Unable to load script": run `adb reverse tcp:8081 tcp:8081` again and reload the app.

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the Metro bundler |
| `npm run android` | Builds and installs the app on a device or emulator |
| `npm run lint` | Runs ESLint |
| `npx tsc --noEmit` | Type checks the project |
| `npm test` | Runs the Jest tests |

## Architecture

The code is split into layers so that API calls, state and UI stay separate:

- **Screens and components** only show data and handle taps. They get data from hooks (`useSearchBooksQuery`, `useFavourite`) and selectors, and they do not call `fetch` themselves.
- **API layer**: `authService.ts` (a small `fetch` wrapper for DummyJSON) and `booksApi.ts` (RTK Query for Open Library). Raw API responses are mapped to app types in `bookUtils.ts`, so screens never see the raw shape.
- **State**: the Redux slices (`auth`, `favourites`) with their thunks, and the RTK Query cache.
- **Storage**: the token in the Keychain (`tokenStorage.ts`) and the favourites in MMKV (`favouritesStorage.ts`), each in its own small module.
- **Features** use each other through their `index.ts` files in most places (for example `useFavourite` and `BookCard`). One exception is the Home screen, which reads the user name and logs out through the auth slice and thunk directly. The store and the navigators are the places that wire all features together.

This keeps the logic easy to test: the validation rules, mappers, slices, thunks and storage modules are tested without the UI, and the screens are tested with mocked API hooks and services.

## Project structure

The project is organised by feature. Each feature owns its screens, state and tests, and shared code lives in `shared/`. The `@/` import alias points to `src/`.

```
src/
├── app/               App entry, Redux store and typed hooks
├── features/
│   ├── auth/          Schemas, auth slice, thunks, token storage, login/register screens
│   ├── books/         Open Library API (api/), mappers and helpers (utils/), hooks (hooks/, such as useDebouncedValue), components and screens (home, search, details)
│   └── favourites/    Favourites screen, favourites state saved with MMKV, and toFavouriteSnapshot
├── navigation/        Navigators and typed param lists
├── shared/            Reusable components (such as the favourite toggle), the MMKV storage instance and constants
└── theme/             Design tokens
```

## State management

The app uses Redux Toolkit. The store has three parts:

- `auth`: `isAuthenticated`, `isRestoring` (true while the stored session is checked when the app starts) and `userName`. It is changed by thunks (`createAsyncThunk`) for login, register, logout and session restore.
- `favourites`: the list of favourite books (a small snapshot of each book). The store reads the saved list from MMKV when the app starts and saves it again every time the list changes.
- `booksApi`: the RTK Query API for Open Library (search, books by subject and book details), with its cache.

The access token is not part of the Redux state: it is stored in the Keychain / Keystore through `tokenStorage.ts`. `RootNavigator` reads `isRestoring` and `isAuthenticated` to show the splash screen (while the saved session is checked, for at least 1.5 seconds), the auth stack or the main tabs.

## Navigation

Route params are typed in `src/navigation/types.ts`. The Details screen receives only a `workId` string, not the whole book object, so it can load its own data.

## Testing and CI

All tests pass: 21 test suites and 128 tests (run `npm test`). The tests cover about 89% of the statements and 82% of the branches (run `npx jest --coverage`). Tests live next to the code they cover, in `__tests__` folders.

**Unit tests (Jest)** check the logic without the UI:

- validation rules for login and registration
- the auth slice, thunks, service and token storage
- the favourites slice, storage and snapshot helper
- the book mapping and search query helpers
- the debounce hook

**Component tests (React Native Testing Library)** render a screen, type and press like a user, and check what is shown: the login screen (validation messages, server errors, successful login), the home screen (loading, error with retry, empty state and navigation), the search screen (debounce, filter chips, empty state and error), the book card (favourite heart), and the shared form components and splash screen.

**Bonus feature:** I chose the component tests with React Native Testing Library as my bonus feature, in addition to the required unit tests.

GitHub Actions runs ESLint, the TypeScript check and the tests on every push to `main` and on every pull request. The `main` branch is protected and needs the CI check to pass before a pull request can be merged.

## Authentication note

Authentication uses [DummyJSON](https://dummyjson.com/docs/auth). Login needs a username (not an email) of an existing DummyJSON user, for example `emilys` / `emilyspass`. DummyJSON does not really save new users, so registration is simulated and sends the user back to the login screen.

## Known issues

- Access tokens expire after 60 minutes and token refresh is not implemented. If the stored token is rejected when the app starts, the user is signed out.
- Search shows the first 20 results only (no paging).
- Favourites are saved on the device, not per account.
- Cover images need internet. Without it, the book cover shows a placeholder icon.
- If the app starts without internet, session restore cannot reach the API, so the user is signed out and the stored token is removed. Because of this, the Favourites tab cannot be opened after an offline start.
- The app has no in-app reader. Books come from Open Library metadata only.

## Key decisions

### Decision 1: The auth token is stored in Keychain/Keystore, not in Redux

**What I decided:** I store the auth token only in the device's secure storage (Keychain on iOS, Keystore on Android) using `react-native-keychain`. I do not keep the token in the Redux store.

**Why:**
- The assignment brief says tokens must not be stored in AsyncStorage or MMKV. Secure storage is the required place for them.
- On Android, `react-native-keychain` encrypts the data with a key that is protected by the OS secure storage (Android Keystore). That key cannot be exported.
- Redux state is just JavaScript memory, and I persist some of it (like favourites) with MMKV. If the token were in Redux, a persistence setup could save it to plain storage by mistake. Redux only holds non-sensitive session data, such as the user's name and the logged-in status.
- Logout removes the token from the Keychain, so no token stays on the device after the user signs out.

**Alternatives I considered:**
- Keeping the token in Redux and excluding it from persistence. I did not choose this because it depends on me never making a configuration mistake. Keeping the token out of Redux is safer by default.
- AsyncStorage or MMKV. The brief does not allow them for tokens. Also, AsyncStorage is not encrypted, and MMKV is not encrypted by default (it only supports optional encryption).

### Decision 2: Thunks for authentication, RTK Query for books

**What I use:** I use `createAsyncThunk` for the auth flow (login, register, logout and restoring the session when the app starts). I use RTK Query for the Open Library data (book list, search and book details).

**Why:**
- Login has several steps: call the DummyJSON API, save the token to Keychain, then save the user's name in Redux. A thunk lets me write these steps in order in one async function and handle errors in one place.
- Books are mostly "fetch and cache" data. RTK Query gives me caching, loading and error states, and it avoids sending the same request again and again.

**What would happen with only one approach:**
- If I used only thunks, I would need to write loading, error and caching logic by hand for every book request. That means more code and more chances for bugs.
- If I used only RTK Query, the login flow would still be possible with mutations, but a thunk is simpler to read for a multi-step flow like this.

### Decision 3: Favourites are saved with MMKV, as a snapshot of each book

**What I decided:** I save the favourites list on the device with MMKV. I save the list as JSON text with `set`, and I read it back with `getString` and `JSON.parse`. For each favourite I save a snapshot of the book, not only its id.

**Why:**
- MMKV is synchronous, so I can read the favourites as soon as the app starts. AsyncStorage is async and needs `await`. The brief allows either one for normal data like favourites.
- The snapshot has five fields: `id`, `title`, `authors` (a list), `coverUrl` and `firstPublishYear`. The function `toFavouriteSnapshot` builds it and removes any extra data from the API, so only these five fields are stored.
- Because of the snapshot, the Favourites tab does not need API requests for the book data.
- When I load the saved data, I check each entry with `isBook`. It must have an `id` (string), a `title` (string) and `authors` (a list). I skip entries that fail this check. If the saved JSON is broken, I return an empty list, so the app does not crash.
- The token is not in MMKV. The brief says tokens must not be stored in AsyncStorage or MMKV, and MMKV is not encrypted by default (it only supports optional encryption). The token stays in Keychain/Keystore (see Decision 1), and MMKV only holds non-sensitive favourites data.

**Limit:** `isBook` only looks at `id`, `title` and `authors`. If I add a new field to the snapshot later, the favourites I saved before will not have it, but they will still load without any error.

**Alternatives I considered:**
- Saving only the book ids and calling the API for every book when the Favourites tab opens. I did not choose this because it needs one request per book every time the tab opens, each book would need its own loading state, and the tab would show nothing if the requests fail.
- AsyncStorage. It would also work for favourites, but it is async, so the app would need `await` when it starts. I chose MMKV for this reason.

### Decision 4: How the smart search works

**What I decided:** The search screen waits until the user stops typing for 400 ms, and only then it calls the API. A small hook, `useDebouncedValue`, does the waiting. If the user types fast, only one request is sent.

**Why:**
- I made the waiting a separate hook, so the screen stays simple and I can test the hook alone with three unit tests.
- With 400 ms, the app does not send a request for every letter, but the results still come quickly after the user stops. A very short delay would still send many requests. A very long delay would feel slow.
- If there is no text and no chip, I do not send a request. I show "Find your next book" instead.
- The text is cleaned by `buildSearchQuery` before it is sent, so characters like quotes and brackets do not break the search.
- A chip and the text are joined into one search, for example `dragon subject:"fantasy"`.
- The screen shows only the first 20 results and says so, so the user is not misled.
- If nothing matches, the user sees "No books found!" with "Clear filters" and "Go back home".
- The search screen uses `currentData` from the RTK Query hook, not `data`. `data` keeps the last result of any search, so the results of an earlier search showed again while a new search was loading. I found this bug when I tested on my phone.

**Alternative I considered:** Calling the API on every keystroke. I did not choose it because it sends many requests that are not needed, and the list would keep changing while the user types.

## AI usage

See [AI_USAGE.md](AI_USAGE.md).